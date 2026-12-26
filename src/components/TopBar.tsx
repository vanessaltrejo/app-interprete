import type { AudioSource } from '../types/session';

interface TopBarProps {
  listening: boolean;
  muted: Record<AudioSource, boolean>;
  canEnd: boolean;
  onToggleMute: (source: AudioSource) => void;
  onEnd: () => void;
}

const muteButtons: { source: AudioSource; label: string }[] = [
  { source: 'mic', label: 'Mi micrófono' },
  { source: 'system', label: 'Zoom' },
];

function describeStatus({ mic, system }: Record<AudioSource, boolean>) {
  if (mic && system) return 'En silencio: no está escuchando';
  if (mic) return 'Escuchando solo Zoom';
  if (system) return 'Escuchando solo tu micrófono';
  return 'Escuchando';
}

export function TopBar({ listening, muted, canEnd, onToggleMute, onEnd }: TopBarProps) {
  return (
    <header className="topBar">
      <h1>Mi apoyo</h1>
      {listening && (
        <span className={muted.mic && muted.system ? 'status off' : 'status'}>{describeStatus(muted)}</span>
      )}
      <div className="actions">
        {listening && muteButtons.map(({ source, label }) => (
          <button key={source} className={muted[source] ? 'muted' : ''} onClick={() => onToggleMute(source)}>
            {label}: {muted[source] ? 'en silencio' : 'activo'}
          </button>
        ))}
        {canEnd && (
          <button
            className="danger"
            onClick={() => {
              if (window.confirm('¿Terminar y borrar toda la conversación? No se puede recuperar.')) onEnd();
            }}
          >
            Terminar y borrar
          </button>
        )}
      </div>
    </header>
  );
}
