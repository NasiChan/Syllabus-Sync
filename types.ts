export enum EventType {
  EXAM = 'EXAM',
  QUIZ = 'QUIZ',
  ASSIGNMENT = 'ASSIGNMENT',
  PROJECT = 'PROJECT',
  HOLIDAY = 'HOLIDAY',
  STUDY_SESSION = 'STUDY_SESSION',
  OTHER = 'OTHER'
}

export interface SyllabusEvent {
  id: string;
  title: string;
  date: string; // ISO YYYY-MM-DD
  time?: string; // Optional time string
  type: EventType;
  description?: string;
  confidenceScore?: number;
  courseName?: string;
  courseCode?: string; // e.g., "MATH 2030"
  professorName?: string;
}

export interface GradingRule {
  category: string;
  weight: string; // e.g., "20%", "100 points"
}

export interface ExtractionResult {
  events: SyllabusEvent[];
  courseName: string;
  courseCode?: string;
  professorName?: string;
  grading: GradingRule[];
}

export type ProcessingStatus = 'IDLE' | 'READING' | 'EXTRACTING' | 'COMPLETE' | 'ERROR';