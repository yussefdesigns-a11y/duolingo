export enum Language {
  ENGLISH = 'English',
  FRENCH = 'French'
}

export enum Difficulty {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}

export enum ViewState {
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  LESSON = 'LESSON',
  LEADERBOARD = 'LEADERBOARD',
  PROFILE = 'PROFILE'
}

export enum QuestionType {
  TRANSLATE_TO_TARGET = 'TRANSLATE_TO_TARGET',
  TRANSLATE_TO_SOURCE = 'TRANSLATE_TO_SOURCE',
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  SPEAKING = 'SPEAKING'
}

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  correctAnswer: string;
  options?: string[]; // For multiple choice
  audioHint?: string; // Text to speak for hint
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  questions: Question[];
  completed: boolean;
  locked: boolean;
  color: string; // Tailwind color class e.g., 'green'
  icon: string; // Icon name
}

export interface UserProgress {
  xp: number;
  streak: number;
  hearts: number;
  gems: number;
  currentLanguage: Language;
  targetLanguage: Language;
  level: Difficulty;
  completedLessons: string[]; // IDs
  name: string;
}
