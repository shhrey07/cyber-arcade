import type { Lesson, Campaign, QuizQuestionData } from "./types";

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface QuizResult {
  lessonId: string;
  score: number;
  totalQuestions: number;
  passed: boolean;
  answers: { questionId: string; selectedIndex: number; correct: boolean }[];
  completedAt: string;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  quizScore: number;
  quizCompletedAt?: string;
  timeSpentSeconds: number;
}

export interface CampaignProgress {
  campaignId: string;
  lessons: LessonProgress[];
  currentLessonIndex: number;
  completed: boolean;
  completedAt?: string;
}

function loadLessons(): { lessons: Lesson[]; campaigns: Campaign[] } {
  const fs = require("fs");
  const path = require("path");
  const filePath = path.join(process.cwd(), "src/lib/education/lessons.json");
  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  return { lessons: data.lessons, campaigns: data.campaigns };
}

let cachedData: { lessons: Lesson[]; campaigns: Campaign[] } | null = null;

export function getEducationData() {
  if (!cachedData) {
    cachedData = loadLessons();
  }
  return cachedData;
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return getEducationData().lessons.find((l) => l.id === lessonId);
}

export function getCampaignById(campaignId: string): Campaign | undefined {
  return getEducationData().campaigns.find((c) => c.id === campaignId);
}

export function getLessonsByCampaign(campaignId: string): Lesson[] {
  return getEducationData().lessons.filter((l) => l.campaign === campaignId).sort((a, b) => a.order - b.order);
}

export function getQuizQuestions(lessonId: string): QuizQuestion[] {
  const lesson = getLessonById(lessonId);
  if (!lesson) return [];
  return lesson.quiz.questions.map((q: QuizQuestionData) => ({
    id: q.id,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
  }));
}

export function submitQuiz(lessonId: string, answers: { questionId: string; selectedIndex: number }[]): QuizResult {
  const questions = getQuizQuestions(lessonId);
  let correct = 0;
  const results = answers.map((a) => {
    const q = questions.find((qq) => qq.id === a.questionId);
    const isCorrect = q && a.selectedIndex === q.correctAnswer;
    if (isCorrect) correct++;
    return {
      questionId: a.questionId,
      selectedIndex: a.selectedIndex,
      correct: isCorrect ?? false,
    };
  });

  const score = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
  return {
    lessonId,
    score,
    totalQuestions: questions.length,
    passed: score >= 70,
    answers: results,
    completedAt: new Date().toISOString(),
  };
}

export function calculateCampaignProgress(campaignId: string, lessonProgresses: LessonProgress[]): CampaignProgress {
  const lessons = getLessonsByCampaign(campaignId);
  const progressMap = new Map(lessonProgresses.map((lp) => [lp.lessonId, lp]));

  const lessonsWithProgress = lessons.map((lesson) => {
    const lp = progressMap.get(lesson.id) ?? {
      lessonId: lesson.id,
      completed: false,
      quizScore: 0,
      timeSpentSeconds: 0,
    };
    return lp;
  });

  const completedCount = lessonsWithProgress.filter((lp) => lp.completed).length;
  const currentIndex = lessonsWithProgress.findIndex((lp) => !lp.completed);
  const completed = completedCount === lessons.length;

  return {
    campaignId,
    lessons: lessonsWithProgress,
    currentLessonIndex: currentIndex >= 0 ? currentIndex : lessons.length - 1,
    completed,
    completedAt: completed ? new Date().toISOString() : undefined,
  };
}

export function calculateXPFromQuiz(quizResult: QuizResult): number {
  const baseXP = quizResult.score * 10;
  const bonusXP = quizResult.passed ? 50 : 0;
  return baseXP + bonusXP;
}

export function calculateClearanceLevel(xp: number): "ANALYST" | "SECURITY_ENGINEER" | "INCIDENT_RESPONDER" | "RED_TEAM" | "CISO" {
  if (xp >= 50000) return "CISO";
  if (xp >= 25000) return "RED_TEAM";
  if (xp >= 10000) return "INCIDENT_RESPONDER";
  if (xp >= 5000) return "SECURITY_ENGINEER";
  return "ANALYST";
}

export function getNextLesson(campaignId: string, completedLessonIds: string[]): Lesson | undefined {
  const lessons = getLessonsByCampaign(campaignId);
  for (const lesson of lessons) {
    if (!completedLessonIds.includes(lesson.id)) {
      return lesson;
    }
  }
  return undefined;
}

export function getCampaignCompletionPercentage(campaignId: string, completedLessonIds: string[]): number {
  const lessons = getLessonsByCampaign(campaignId);
  if (lessons.length === 0) return 0;
  const completed = lessons.filter((l) => completedLessonIds.includes(l.id)).length;
  return Math.round((completed / lessons.length) * 100);
}