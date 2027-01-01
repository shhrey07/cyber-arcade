export interface Lesson {
  id: string;
  title: string;
  campaign: string;
  level: number;
  order: number;
  trapIds: string[];
  objectives: string[];
  content: {
    briefing: string;
    keyConcepts: string[];
    redFlags: string[];
    safePatterns: string[];
  };
  quiz: {
    questions: QuizQuestionData[];
  };
}

export interface QuizQuestionData {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  levels: number;
  lessons: string[];
}

export interface EducationData {
  lessons: Lesson[];
  campaigns: Campaign[];
}