// Health logging types (frontend types until database types are generated)

export type SymptomSeverity = 'low' | 'medium' | 'high';
export type ReminderType = 'medication' | 'appointment' | 'surgery' | 'checkup' | 'general';
export type RepeatType = 'none' | 'daily' | 'weekly' | 'custom';

export interface SymptomLog {
  id: string;
  user_id: string;
  log_date: string;
  symptom_name: string;
  severity: SymptomSeverity;
  notes?: string;
  created_at: string;
}

export interface DoctorVisit {
  id: string;
  user_id: string;
  visit_date: string;
  doctor_name: string;
  specialty?: string;
  reason?: string;
  prescription_summary?: string;
  notes?: string;
  created_at: string;
}

export interface Medication {
  id: string;
  user_id: string;
  medicine_name: string;
  dosage?: string;
  frequency: string;
  start_date: string;
  end_date?: string;
  is_active: boolean;
  notes?: string;
  created_at: string;
}

export interface Reminder {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  reminder_type: ReminderType;
  reminder_date: string;
  reminder_time?: string;
  repeat_option: RepeatType;
  is_completed: boolean;
  medication_id?: string;
  doctor_visit_id?: string;
  surgery_id?: string;
  created_at: string;
}

// Calendar dot types for color coding
export interface CalendarDotData {
  date: string;
  hasSymptoms: boolean;
  hasMedication: boolean;
  hasDoctorVisit: boolean;
  hasSurgery: boolean;
}

// Common symptom options
export const COMMON_SYMPTOMS = [
  { id: 'fever', label: 'Fever', icon: '🌡️' },
  { id: 'headache', label: 'Headache', icon: '🤕' },
  { id: 'fatigue', label: 'Fatigue', icon: '😴' },
  { id: 'nausea', label: 'Nausea', icon: '🤢' },
  { id: 'pain', label: 'Pain', icon: '💢' },
  { id: 'cough', label: 'Cough', icon: '😷' },
  { id: 'dizziness', label: 'Dizziness', icon: '😵' },
  { id: 'insomnia', label: 'Insomnia', icon: '😫' },
] as const;
