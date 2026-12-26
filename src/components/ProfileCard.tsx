import { useState, type ReactNode } from 'react';
import type { Language } from '../types/session';

interface ProfileCardProps {
  title: string;
  // Only the people heard through Zoom have a language to set up.
  language?: Language;
  onLanguageChange?: (language: Language) => void;
  languageConfirmed?: boolean;
  children: ReactNode;
}

const languages: { code: Language; name: string }[] = [
  { code: 'en', name: 'Inglés' },
  { code: 'es', name: 'Español' },
];

export function ProfileCard({ title, language, onLanguageChange, languageConfirmed, children }: ProfileCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <section className={`card ${language ? `lang-${language}` : 'interpreter'}`}>
      <h2>
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          {title}
          <span aria-hidden="true">{open ? '▲' : '▼'}</span>
        </button>
      </h2>
      {/* Part of the initial setup only. */}
      {language && !languageConfirmed && (
        <div className="segmented language" role="group" aria-label={`Idioma de ${title}`}>
          {languages.map(({ code, name }) => (
            <button key={code} className={`lang-${code}`} aria-pressed={language === code} onClick={() => onLanguageChange?.(code)}>
              {name}
            </button>
          ))}
        </div>
      )}
      <div className="cardBody" hidden={!open}>{children}</div>
    </section>
  );
}
