export interface DayTopic {
  day: number;
  title: string;
  domain: number; // 1-5
  week: number;
}

export interface Question {
  id: string;
  type: 'MCQ' | 'SCENARIO' | 'PBQ';
  question: string;
  options?: string[]; // For MCQ
  correctAnswer?: string; // For MCQ/Scenario (index or value)
  explanation: string;
  userAnswer?: string;
}

export interface Flashcard {
  id: string;
  term: string;
  definition: string;
}

export interface DailyContent {
  planPoints: string[];
  videoTitles: string[];
  notesChecklist: string[];
  reviewChecklist: string[];
  questions: Question[];
  flashcards: Flashcard[];
}

export interface UserState {
  currentDay: number;
  completedDays: number[];
  quizScores: Record<number, { correct: number; total: number }>; // day -> score
  domainMastery: Record<number, number>; // Domain 1-5, 0-100 score
  studyStreak: number;
  lastStudyDate: string; // ISO Date
  generatedContentCache: Record<number, DailyContent>; // Cache daily content to save API calls
  masteredTerms: string[]; // List of terms marked as known
}

export const INITIAL_STATE: UserState = {
  currentDay: 1,
  completedDays: [],
  quizScores: {},
  domainMastery: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  studyStreak: 0,
  lastStudyDate: new Date().toISOString(),
  generatedContentCache: {},
  masteredTerms: [],
};