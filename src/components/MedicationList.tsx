import type { Medication } from '../types/session';

interface MedicationListProps {
  medications: Medication[];
  onChange: (medications: Medication[]) => void;
}

type MedicationField = Exclude<keyof Medication, 'id'>;

const fields: { key: MedicationField; label: string; suggestions?: string[] }[] = [
  { key: 'name', label: 'Medicina' },
  { key: 'dose', label: 'Dosis' },
  {
    key: 'frequency',
    label: 'Cada cuándo',
    suggestions: ['1 vez al día', '2 veces al día', 'Cada 6 horas', 'Cada 8 horas', 'Cada 12 horas', 'Solo si hace falta'],
  },
  {
    key: 'duration',
    label: 'Duración',
    suggestions: ['5 días', '7 días', '10 días', '1 mes', '3 meses', 'Permanente'],
  },
];

export function MedicationList({ medications, onChange }: MedicationListProps) {
  const add = () => {
    const id = Math.max(0, ...medications.map((medication) => medication.id)) + 1;
    onChange([...medications, { id, name: '', dose: '', frequency: '', duration: '' }]);
  };

  const update = (id: number, field: MedicationField, value: string) => {
    onChange(medications.map((medication) => (medication.id === id ? { ...medication, [field]: value } : medication)));
  };

  return (
    <>
      <h3>Medicamentos</h3>
      {medications.map((medication) => (
        <div key={medication.id} className="medication">
          {fields.map(({ key, label, suggestions }) => (
            <input
              key={key}
              aria-label={label}
              placeholder={label}
              value={medication[key]}
              autoComplete="off"
              list={suggestions && `suggestions-${key}`}
              onChange={(event) => update(medication.id, key, event.target.value)}
            />
          ))}
          <button onClick={() => onChange(medications.filter(({ id }) => id !== medication.id))}>Quitar</button>
        </div>
      ))}
      <button onClick={add}>+ Agregar medicamento</button>
      {fields.map(({ key, suggestions }) => suggestions && (
        <datalist key={key} id={`suggestions-${key}`}>
          {suggestions.map((suggestion) => <option key={suggestion} value={suggestion} />)}
        </datalist>
      ))}
    </>
  );
}
