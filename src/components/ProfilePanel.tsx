import type { ReactNode } from 'react';
import type { Language, Profiles } from '../types/session';
import { Checklist } from './Checklist';
import { GrowingTextarea } from './GrowingTextarea';
import { MedicationList } from './MedicationList';
import { ProfileCard } from './ProfileCard';

interface ProfilePanelProps {
  profiles: Profiles;
  patientLanguage: Language;
  onPatientLanguageChange: (language: Language) => void;
  languageConfirmed: boolean;
  onConfirmLanguage: () => void;
  children: ReactNode;
  onChange: <Field extends keyof Profiles>(field: Field, value: Profiles[Field]) => void;
}

type TextField = 'patientName' | 'age' | 'socialSecurity' | 'symptom' | 'allergies' | 'surgeries' | 'doctorName';

const conditions = ['Diabetes', 'Hipertensión'];
const habits = ['Fuma', 'Alcohol'];
const sexes = ['Masculino', 'Femenino'] as const;

export function ProfilePanel(props: ProfilePanelProps) {
  const { profiles, patientLanguage, onPatientLanguageChange, languageConfirmed, onConfirmLanguage, onChange, children } = props;
  // The two always speak different languages, so choosing one sets the other.
  const otherLanguage = (language: Language): Language => (language === 'en' ? 'es' : 'en');

  // autoComplete is off so Chrome does not remember patient data.
  const text = (field: TextField, label: string) => (
    <input
      aria-label={label}
      placeholder={label}
      value={profiles[field]}
      autoComplete="off"
      onChange={(event) => onChange(field, event.target.value)}
    />
  );

  const openText = (field: TextField, label: string) => (
    <GrowingTextarea
      aria-label={label}
      placeholder={label}
      value={profiles[field]}
      autoComplete="off"
      onChange={(event) => onChange(field, event.target.value)}
    />
  );

  return (
    <aside className="profiles">
      <ProfileCard title="Paciente" language={patientLanguage} onLanguageChange={onPatientLanguageChange}
        languageConfirmed={languageConfirmed}>
        {text('patientName', 'Nombre')}
        <div className="segmented" role="group" aria-label="Sexo">
          {sexes.map((sex) => (
            <button key={sex} className={sex.toLowerCase()} aria-pressed={profiles.sex === sex} onClick={() => onChange('sex', profiles.sex === sex ? '' : sex)}>
              {sex}
            </button>
          ))}
        </div>
        <div className="ageRow">
            <input
            aria-label="Edad"
            placeholder="Edad"
            value={profiles.age}
            inputMode="numeric"
            maxLength={3}
            autoComplete="off"
            onChange={(event) => onChange('age', event.target.value.replace(/\D/g, ''))}
          />
          {text('socialSecurity', 'Seguro social')}
        </div>

        {openText('symptom', 'Motivo de la consulta')}

        <h3>Padecimientos</h3>
        <Checklist items={conditions} answers={profiles.answers} onChange={(answers) => onChange('answers', answers)} />

        {openText('allergies', 'Alergias')}

        <h3>Antecedentes</h3>
        <Checklist
          items={profiles.sex === 'Femenino' ? [...habits, 'Embarazo'] : habits}
          answers={profiles.answers}
          onChange={(answers) => onChange('answers', answers)}
        />
        {text('surgeries', 'Cirugías')}
      </ProfileCard>

      <ProfileCard
        title="Doctor/a"
        language={otherLanguage(patientLanguage)}
        onLanguageChange={(language) => onPatientLanguageChange(otherLanguage(language))}
        languageConfirmed={languageConfirmed}
      >
        {text('doctorName', 'Nombre')}
        <MedicationList
          medications={profiles.medications}
          onChange={(medications) => onChange('medications', medications)}
        />
      </ProfileCard>

      {children}

      {!languageConfirmed && <button className="confirm" onClick={onConfirmLanguage}>Confirmar idiomas</button>}
    </aside>
  );
}
