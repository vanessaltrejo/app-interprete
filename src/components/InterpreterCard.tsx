import type { FreeTexts } from '../types/session';
import { GrowingTextarea } from './GrowingTextarea';
import { ProfileCard } from './ProfileCard';

interface InterpreterCardProps {
  texts: FreeTexts;
  onChange: (field: keyof FreeTexts, value: string) => void;
}

const boxes: { key: keyof FreeTexts; label: string }[] = [
  { key: 'notes', label: 'Mis notas' },
  { key: 'glossary', label: 'Mi glosario' },
];

export function InterpreterCard({ texts, onChange }: InterpreterCardProps) {
  return (
    <ProfileCard title="Intérprete">
      {boxes.map(({ key, label }) => (
        <GrowingTextarea
          key={key}
          aria-label={label}
          placeholder={label}
          autoComplete="off"
          value={texts[key]}
          onChange={(event) => onChange(key, event.target.value)}
        />
      ))}
    </ProfileCard>
  );
}
