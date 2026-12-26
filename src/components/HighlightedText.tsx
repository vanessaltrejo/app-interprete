// Numbers, units and frequencies are where a recognition mistake is most dangerous.
const critical = /(\d+(?:[.,:/-]\d+)*|\b(?:once|twice|daily|weekly|hours?|days?|weeks?|months?|mg|milligrams?|miligramos?|veces|diario|horas?|días?|semanas?|mes(?:es)?)\b)/giu;

export function HighlightedText({ text }: { text: string }) {
  // split() with a capturing group leaves the matches at the odd positions.
  return text.split(critical).map((part, index) => (index % 2 ? <mark key={index}>{part}</mark> : part));
}
