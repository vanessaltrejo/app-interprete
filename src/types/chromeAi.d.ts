// Chrome's on-device APIs that TypeScript's DOM library does not fully declare yet.
export {};

declare global {
  type ModelState = 'unavailable' | 'downloadable' | 'downloading' | 'available';

  interface LocalSpeechOptions {
    langs: string[];
    processLocally: boolean;
  }

  interface LocalSpeechResult {
    readonly isFinal: boolean;
    readonly 0: { readonly transcript: string };
  }

  interface LocalSpeechEvent {
    readonly resultIndex: number;
    readonly results: { readonly length: number; readonly [index: number]: LocalSpeechResult };
  }

  interface LocalSpeechRecognition {
    lang: string;
    processLocally: boolean;
    continuous: boolean;
    interimResults: boolean;
    onresult: ((event: LocalSpeechEvent) => void) | null;
    onerror: ((event: { readonly error: string }) => void) | null;
    onend: (() => void) | null;
    start(track: MediaStreamTrack): void;
    abort(): void;
  }

  var SpeechRecognition: {
    new (): LocalSpeechRecognition;
    available(options: LocalSpeechOptions): Promise<ModelState>;
    install(options: LocalSpeechOptions): Promise<boolean>;
  };

  interface DownloadMonitor {
    addEventListener(type: 'downloadprogress', listener: (event: { loaded: number }) => void): void;
  }

  interface LocalTranslator {
    translate(text: string): Promise<string>;
    destroy(): void;
  }

  interface TranslatorLanguages {
    sourceLanguage: string;
    targetLanguage: string;
  }

  var Translator: {
    availability(options: TranslatorLanguages): Promise<ModelState>;
    create(options: TranslatorLanguages): Promise<LocalTranslator>;
  };

  interface LocalLanguageDetector {
    detect(text: string): Promise<{ detectedLanguage: string; confidence: number }[]>;
  }

  interface DetectorOptions {
    expectedInputLanguages: string[];
  }

  var LanguageDetector: {
    availability(options: DetectorOptions): Promise<ModelState>;
    create(options: DetectorOptions): Promise<LocalLanguageDetector>;
  };
}
