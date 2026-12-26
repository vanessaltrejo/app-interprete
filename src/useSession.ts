import { useEffect, useRef, useState } from 'react';
import { captureAudio, type AudioCapture } from './services/audioCapture';
import type { LanguageModels } from './services/languageModels';
import { pickLanguage } from './services/languagePicker';
import { transcribe, type Candidates, type Transcription } from './services/transcription';
import type { AudioSource, FreeTexts, Language, Message, Profiles, Speaker } from './types/session';

const sources: AudioSource[] = ['mic', 'system'];
const emptyPartials: Record<AudioSource, string> = { mic: '', system: '' };
const unmuted: Record<AudioSource, boolean> = { mic: false, system: false };

const emptyProfiles: Profiles = {
  patientName: '',
  sex: '',
  age: '',
  socialSecurity: '',
  symptom: '',
  answers: {},
  allergies: '',
  surgeries: '',
  doctorName: '',
  medications: [],
};

const emptyTexts: FreeTexts = { notes: '', glossary: '' };

interface ActiveSession {
  capture: AudioCapture;
  transcriptions: Record<AudioSource, Transcription>;
  // Sentences are processed one after another so they keep the order they were said in.
  queue: Promise<void>;
  closed: boolean;
}

export function useSession() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [partials, setPartials] = useState(emptyPartials);
  const [muted, setMuted] = useState(unmuted);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [profiles, setProfiles] = useState(emptyProfiles);
  const [texts, setTexts] = useState(emptyTexts);
  const [patientLanguage, setPatientLanguage] = useState<Language>('es');
  const [languageConfirmed, setLanguageConfirmed] = useState(false);
  // Sentences arrive through callbacks created at start, so they read the latest choice from a ref.
  const patientLanguageRef = useRef<Language>('es');
  const session = useRef<ActiveSession | null>(null);
  const nextId = useRef(0);

  const stopListening = () => {
    const active = session.current;
    if (!active) return;
    active.closed = true;
    sources.forEach((source) => active.transcriptions[source].stop());
    active.capture.stop();
    session.current = null;
    setListening(false);
    setPartials(emptyPartials);
  };

  const speakerFor = (language: Language): Speaker => (
    language === patientLanguageRef.current ? 'patient' : 'doctor'
  );

  const changePatientLanguage = (language: Language) => {
    patientLanguageRef.current = language;
    setPatientLanguage(language);
    // Lines already on screen follow the new choice too.
    setMessages((current) => current.map((message) => (
      message.speaker === 'me' ? message : { ...message, speaker: speakerFor(message.language) }
    )));
  };

  const addSentence = async (
    active: ActiveSession,
    models: LanguageModels,
    source: AudioSource,
    candidates: Candidates,
  ) => {
    const sentence = await pickLanguage(models.detector, candidates);
    if (!sentence || active.closed) return;

    // On the Zoom audio the language is only a first guess of who spoke; the user can change it.
    const speaker: Speaker = source === 'mic' ? 'me' : speakerFor(sentence.language);
    const id = nextId.current++;
    const time = new Date().toLocaleTimeString('es-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    setMessages((current) => [...current, { id, speaker, time, ...sentence }]);

    if (speaker === 'me') return;
    const translation = await models.translators[sentence.language].translate(sentence.text);
    if (active.closed) return;
    setMessages((current) => current.map((message) => (message.id === id ? { ...message, translation } : message)));
  };

  const start = async (models: LanguageModels) => {
    setError('');
    try {
      const capture = await captureAudio();
      const listen = (source: AudioSource) => transcribe({
        source,
        track: capture.tracks[source],
        locales: models.locales,
        onPartial: (text) => setPartials((current) => ({ ...current, [source]: text })),
        onSentence: (candidates) => {
          active.queue = active.queue
            .then(() => addSentence(active, models, source, candidates))
            .catch((reason) => setError(String(reason)));
        },
        onFailure: setError,
      });
      const active: ActiveSession = {
        capture,
        transcriptions: { mic: listen('mic'), system: listen('system') },
        queue: Promise.resolve(),
        closed: false,
      };
      session.current = active;
      setMuted(unmuted);
      setListening(true);

      // Chrome's own "stop sharing" button ends the track without telling the app otherwise.
      capture.tracks.system.onended = () => {
        stopListening();
        setError('Se dejó de compartir el audio de la Mac. Pulsa "Iniciar" para seguir.');
      };
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    }
  };

  const toggleMute = (source: AudioSource) => {
    const next = !muted[source];
    session.current?.transcriptions[source].setMuted(next);
    setMuted({ ...muted, [source]: next });
  };

  const toggleSpeaker = (id: number) => {
    setMessages((current) => current.map((message) => (message.id === id
      ? { ...message, speaker: message.speaker === 'patient' ? 'doctor' : 'patient' }
      : message)));
  };

  const updateProfile = <Field extends keyof Profiles>(field: Field, value: Profiles[Field]) => {
    setProfiles((current) => ({ ...current, [field]: value }));
  };

  const updateText = (field: keyof FreeTexts, value: string) => {
    setTexts((current) => ({ ...current, [field]: value }));
  };

  const confirmLanguage = () => setLanguageConfirmed(true);

  const endSession = () => {
    stopListening();
    setMessages([]);
    setProfiles(emptyProfiles);
    setTexts(emptyTexts);
    changePatientLanguage('es');
    setLanguageConfirmed(false);
    setError('');
  };

  // Refreshing or closing the tab erases everything, so warn first.
  const hasData = messages.length > 0 || JSON.stringify([profiles, texts]) !== JSON.stringify([emptyProfiles, emptyTexts]);
  useEffect(() => {
    if (!hasData) return undefined;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasData]);

  return {
    messages, partials, muted, listening, error, profiles, texts, hasData, patientLanguage, languageConfirmed,
    start, toggleMute, toggleSpeaker, updateProfile, updateText, changePatientLanguage, confirmLanguage, endSession,
  };
}
