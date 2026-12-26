import type { AudioSource, Language } from '../types/session';

// How long to wait for the second recognizer before picking a result.
const pairingDelayMs = 1500;
const fatalErrors = ['not-allowed', 'service-not-allowed', 'language-not-supported', 'audio-capture'];

export type Candidates = Partial<Record<Language, string>>;

interface TranscriptionOptions {
  source: AudioSource;
  track: MediaStreamTrack;
  locales: Record<Language, string>;
  onPartial: (text: string) => void;
  onSentence: (candidates: Candidates) => void;
  onFailure: (error: string) => void;
}

export interface Transcription {
  setMuted: (muted: boolean) => void;
  stop: () => void;
}

// Runs one recognizer per language over the same audio, because speakers mix both.
export function transcribe(options: TranscriptionOptions): Transcription {
  const { source, track, locales, onPartial, onSentence, onFailure } = options;
  const partials: Candidates = {};
  let sentence: Candidates = {};
  let timer: number | undefined;
  let stopped = false;

  const reportPartial = () => {
    const [longest = ''] = Object.values(partials).sort((a, b) => b.length - a.length);
    onPartial(longest);
  };

  const flush = () => {
    timer = undefined;
    const candidates = sentence;
    sentence = {};
    onSentence(candidates);
  };

  const listen = (language: Language) => {
    const recognition = new SpeechRecognition();
    const ownTrack = track.clone();
    let failed = false;
    let startedAt = 0;
    let quickEnds = 0;

    const start = () => {
      if (stopped) return;
      startedAt = performance.now();
      try {
        recognition.start(ownTrack);
      } catch (error) {
        onFailure(`${source} ${language}: ${error}`);
      }
    };

    recognition.lang = locales[language];
    recognition.processLocally = true;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let partial = '';
      for (let index = event.resultIndex; index < event.results.length; index++) {
        const result = event.results[index];
        if (result.isFinal) {
          sentence[language] = `${sentence[language] ?? ''}${result[0].transcript}`;
          timer ??= window.setTimeout(flush, pairingDelayMs);
        } else {
          partial += result[0].transcript;
        }
      }
      partials[language] = partial;
      reportPartial();
    };

    recognition.onerror = ({ error }) => {
      if (error === 'no-speech' || error === 'aborted') return;
      failed = fatalErrors.includes(error);
      onFailure(`${source} ${language}: ${error}`);
    };

    // Recognition ends on its own from time to time; restart unless it keeps failing.
    recognition.onend = () => {
      quickEnds = performance.now() - startedAt < 1000 ? quickEnds + 1 : 0;
      if (quickEnds >= 5) onFailure(`${source} ${language}: el reconocimiento se detiene solo.`);
      else if (!failed) window.setTimeout(start, 200);
    };

    start();
    return { recognition, ownTrack };
  };

  const listeners = [listen('en'), listen('es')];

  return {
    setMuted: (muted) => listeners.forEach(({ ownTrack }) => { ownTrack.enabled = !muted; }),
    stop: () => {
      stopped = true;
      window.clearTimeout(timer);
      listeners.forEach(({ recognition, ownTrack }) => {
        recognition.abort();
        ownTrack.stop();
      });
    },
  };
}
