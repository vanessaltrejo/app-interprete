export type Language = 'en' | 'es';

export type AudioSource = 'mic' | 'system';

export type Speaker = 'patient' | 'doctor' | 'me';

export interface Message {
  id: number;
  speaker: Speaker;
  language: Language;
  time: string;
  text: string;
  translation?: string;
}

// A missing item means it was not asked.
export type Answer = 'yes' | 'no';

export type Answers = Partial<Record<string, Answer>>;

export interface Medication {
  id: number;
  name: string;
  dose: string;
  frequency: string;
  duration: string;
}

export interface Profiles {
  patientName: string;
  sex: '' | 'Masculino' | 'Femenino';
  age: string;
  socialSecurity: string;
  symptom: string;
  answers: Answers;
  allergies: string;
  surgeries: string;
  doctorName: string;
  medications: Medication[];
}

export interface FreeTexts {
  notes: string;
  glossary: string;
}
