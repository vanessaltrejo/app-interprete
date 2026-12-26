import { useEffect, useState } from 'react';
import { loadLanguageModels, type LanguageModels, type ModelsStatus } from '../services/languageModels';

interface StartPanelProps {
  onStart: (models: LanguageModels) => void;
}

export function StartPanel({ onStart }: StartPanelProps) {
  const [status, setStatus] = useState<ModelsStatus>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const refresh = () => loadLanguageModels().then(setStatus).catch((reason) => setError(String(reason)));

  useEffect(() => { void refresh(); }, []);

  if (!status) return <div className="startPanel">{error || 'Revisando Chrome…'}</div>;

  if (status.kind === 'unsupported') return <div className="startPanel">{status.reason}</div>;

  if (status.kind === 'ready') {
    return (
      <div className="startPanel">
        <button className="primary" onClick={() => onStart(status.models)}>Iniciar</button>
        <span className="hint">Pantalla completa, con audio</span>
      </div>
    );
  }

  const [next] = status.downloads;
  const download = async () => {
    // run() is called before any await so the click still counts for Chrome.
    const job = next.run();
    setBusy(true);
    setError('');
    try {
      await job;
    } catch (reason) {
      setError(String(reason));
    }
    await refresh();
    setBusy(false);
  };

  return (
    <div className="startPanel">
      <button className="primary" disabled={busy} onClick={download}>
        {busy ? 'Descargando…' : `Descargar ${next.label} (faltan ${status.downloads.length})`}
      </button>
      {error && <span className="error">{error}</span>}
    </div>
  );
}
