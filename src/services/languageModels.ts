import type { Language } from '../types/session';

// Spanish codes are tried in order; the first one Chrome supports on-device wins.
const speechLocales: Record<Language, string[]> = {
  en: ['en-US'],
  es: ['es-US', 'es-MX', 'es-ES'],
};
const detectorOptions = { expectedInputLanguages: ['en', 'es'] };

export interface LanguageModels {
  locales: Record<Language, string>;
  translators: Record<Language, LocalTranslator>;
  detector: LocalLanguageDetector;
}

export interface Download {
  label: string;
  // Must be called directly from a click: Chrome allows one download per click.
  run: () => Promise<unknown>;
}

export type ModelsStatus =
  | { kind: 'ready'; models: LanguageModels }
  | { kind: 'missing'; downloads: Download[] }
  | { kind: 'unsupported'; reason: string };

const localSpeech = (locale: string): LocalSpeechOptions => ({ langs: [locale], processLocally: true });

const translationPair = (source: Language): TranslatorLanguages => ({
  sourceLanguage: source,
  targetLanguage: source === 'en' ? 'es' : 'en',
});

async function findSpeechLocale(language: Language) {
  for (const locale of speechLocales[language]) {
    const state = await SpeechRecognition.available(localSpeech(locale));
    if (state !== 'unavailable') return { locale, state };
  }
  return undefined;
}

export async function loadLanguageModels(): Promise<ModelsStatus> {
  if (!('SpeechRecognition' in window && 'Translator' in window && 'LanguageDetector' in window)) {
    return { kind: 'unsupported', reason: 'Abre la app en Google Chrome actualizado.' };
  }

  const downloads: Download[] = [];
  const locales: Record<Language, string> = { en: '', es: '' };

  for (const language of ['en', 'es'] as const) {
    const speech = await findSpeechLocale(language);
    if (!speech) return { kind: 'unsupported', reason: `Chrome no tiene voz local para "${language}".` };
    locales[language] = speech.locale;
    if (speech.state !== 'available') {
      downloads.push({
        label: `voz ${speech.locale}`,
        run: () => SpeechRecognition.install(localSpeech(speech.locale)),
      });
    }
  }

  for (const source of ['en', 'es'] as const) {
    const pair = translationPair(source);
    const state = await Translator.availability(pair);
    const label = `traductor ${pair.sourceLanguage}→${pair.targetLanguage}`;
    if (state === 'unavailable') return { kind: 'unsupported', reason: `No está disponible el ${label}.` };
    if (state !== 'available') downloads.push({ label, run: () => Translator.create(pair) });
  }

  const detectorState = await LanguageDetector.availability(detectorOptions);
  if (detectorState === 'unavailable') {
    return { kind: 'unsupported', reason: 'No está disponible el detector de idioma.' };
  }
  if (detectorState !== 'available') {
    downloads.push({ label: 'detector de idioma', run: () => LanguageDetector.create(detectorOptions) });
  }

  if (downloads.length) return { kind: 'missing', downloads };

  const [english, spanish, detector] = await Promise.all([
    Translator.create(translationPair('en')),
    Translator.create(translationPair('es')),
    LanguageDetector.create(detectorOptions),
  ]);
  return { kind: 'ready', models: { locales, translators: { en: english, es: spanish }, detector } };
}
