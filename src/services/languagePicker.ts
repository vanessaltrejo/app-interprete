import type { Language } from '../types/session';
import type { Candidates } from './transcription';

const countWords = (text: string) => text.trim().split(/\s+/).length;

export interface Sentence {
  language: Language;
  text: string;
}

// Picks the candidate that looks most like the language of the recognizer that produced it.
export async function pickLanguage(
  detector: LocalLanguageDetector,
  candidates: Candidates,
): Promise<Sentence | undefined> {
  const entries = (Object.entries(candidates) as [Language, string][])
    .map(([language, text]) => ({ language, text: text.trim() }))
    .filter(({ text }) => text);
  if (!entries.length) return undefined;

  const longest = Math.max(...entries.map(({ text }) => countWords(text)));
  const scored = await Promise.all(entries.map(async ({ language, text }) => {
    const detections = await detector.detect(text);
    const score = detections.find((detection) => detection.detectedLanguage === language)?.confidence ?? 0;
    // A much shorter result means that recognizer missed most of the sentence.
    return { language, text, score, fragment: countWords(text) < longest / 2 };
  }));
  scored.sort((a, b) => Number(a.fragment) - Number(b.fragment) || b.score - a.score);
  const { language, text } = scored[0];
  return { language, text };
}
