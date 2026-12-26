import { useEffect, useRef, type ReactNode } from 'react';
import type { AudioSource, Language, Message, Speaker } from '../types/session';
import { HighlightedText } from './HighlightedText';

interface ChatProps {
  messages: Message[];
  partials: Record<AudioSource, string>;
  patientLanguage: Language;
  onToggleSpeaker: (id: number) => void;
  children?: ReactNode;
}

const speakerNames: Record<Speaker, string> = { patient: 'Paciente', doctor: 'Doctor/a', me: 'Tú' };

export function Chat({ messages, partials, patientLanguage, onToggleSpeaker, children }: ChatProps) {
  // Each person takes the color of the language chosen for them.
  const colorClass = (speaker: Speaker) => {
    if (speaker === 'me') return 'me';
    const doctorLanguage = patientLanguage === 'en' ? 'es' : 'en';
    return `lang-${speaker === 'patient' ? patientLanguage : doctorLanguage}`;
  };
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView(); }, [messages, partials]);

  return (
    <main className="chat">
      {messages.map((message) => (
        <article key={message.id} className={`message ${colorClass(message.speaker)}`}>
          {message.speaker === 'me' ? (
            <span className="speaker">{speakerNames.me} · {message.time}</span>
          ) : (
            <button className="speaker" title="Cambiar quién habló" onClick={() => onToggleSpeaker(message.id)}>
              {speakerNames[message.speaker]} · {message.time}
            </button>
          )}
          <p><HighlightedText text={message.text} /></p>
          {message.translation && <p className="translation"><HighlightedText text={message.translation} /></p>}
        </article>
      ))}
      {partials.system && <p className="partial">Zoom: {partials.system}</p>}
      {partials.mic && <p className="partial mine">Tú: {partials.mic}</p>}
      {children}
      <div ref={end} />
    </main>
  );
}
