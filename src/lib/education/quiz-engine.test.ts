import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  getEducationData,
  getLessonById,
  getLessonsByCampaign,
  getQuizQuestions,
  submitQuiz,
  calculateXPFromQuiz,
  calculateClearanceLevel,
  getCampaignCompletionPercentage,
  calculateCampaignProgress,
} from "./quiz-engine";

// Reset module cache before each test
beforeEach(() => {
  vi.resetModules();
});

describe("Education Quiz Engine", () => {
  describe("Data Loading", () => {
    it("loads lessons and campaigns", () => {
      const { lessons, campaigns } = getEducationData();
      expect(lessons.length).toBeGreaterThan(0);
      expect(campaigns.length).toBe(7);
    });

    it("finds lesson by id", () => {
      const lesson = getLessonById("lesson-01-env-secrets");
      expect(lesson).toBeDefined();
      expect(lesson?.title).toBe("Environment Variables & Secret Management");
      expect(lesson?.campaign).toBe("campaign-1");
    });

    it("returns undefined for unknown lesson", () => {
      const lesson = getLessonById("unknown-lesson");
      expect(lesson).toBeUndefined();
    });

    it("gets lessons by campaign in order", () => {
      const lessons = getLessonsByCampaign("campaign-1");
      expect(lessons.length).toBe(5);
      expect(lessons[0].id).toBe("lesson-01-env-secrets");
      expect(lessons[4].id).toBe("lesson-05-authorization-bypass");
    });

    it("gets quiz questions for a lesson", () => {
      const questions = getQuizQuestions("lesson-01-env-secrets");
      expect(questions.length).toBe(3);
      expect(questions[0].id).toBe("q1");
      expect(questions[0].options.length).toBe(4);
    });
  });

  describe("Quiz Submission", () => {
    it("calculates correct score for perfect answers", () => {
      const result = submitQuiz("lesson-01-env-secrets", [
        { questionId: "q1", selectedIndex: 0 },
        { questionId: "q2", selectedIndex: 2 },
        { questionId: "q3", selectedIndex: 1 },
      ]);
      expect(result.score).toBe(100);
      expect(result.passed).toBe(true);
      expect(result.totalQuestions).toBe(3);
    });

    it("calculates correct score for partial answers", () => {
      const result = submitQuiz("lesson-01-env-secrets", [
        { questionId: "q1", selectedIndex: 0 },
        { questionId: "q2", selectedIndex: 0 }, // wrong
        { questionId: "q3", selectedIndex: 1 },
      ]);
      expect(result.score).toBe(67); // 2/3 = 66.66... rounded to 67
      expect(result.passed).toBe(false); // below 70%
    });

    it("returns 0 score for all wrong answers", () => {
      const result = submitQuiz("lesson-01-env-secrets", [
        { questionId: "q1", selectedIndex: 1 },
        { questionId: "q2", selectedIndex: 0 },
        { questionId: "q3", selectedIndex: 0 },
      ]);
      expect(result.score).toBe(0);
      expect(result.passed).toBe(false);
    });

    it("handles empty answers", () => {
      const result = submitQuiz("lesson-01-env-secrets", []);
      expect(result.score).toBe(0);
      expect(result.passed).toBe(false);
    });

    it("returns answer details with correctness", () => {
      const result = submitQuiz("lesson-01-env-secrets", [
        { questionId: "q1", selectedIndex: 0 },
        { questionId: "q2", selectedIndex: 0 },
      ]);
      expect(result.answers.length).toBe(2);
      expect(result.answers[0].correct).toBe(true);
      expect(result.answers[1].correct).toBe(false);
    });
  });

  describe("XP Calculation", () => {
    it("calculates XP correctly for passing quiz", () => {
      const xp = calculateXPFromQuiz({
        lessonId: "test",
        score: 100,
        totalQuestions: 3,
        passed: true,
        answers: [],
        completedAt: new Date().toISOString(),
      });
      expect(xp).toBe(1050); // 100 * 10 + 50
    });

    it("calculates XP correctly for failing quiz", () => {
      const xp = calculateXPFromQuiz({
        lessonId: "test",
        score: 50,
        totalQuestions: 3,
        passed: false,
        answers: [],
        completedAt: new Date().toISOString(),
      });
      expect(xp).toBe(500); // 50 * 10 + 0
    });
  });

  describe("Clearance Level Calculation", () => {
    it("returns ANALYST for low XP", () => {
      expect(calculateClearanceLevel(0)).toBe("ANALYST");
      expect(calculateClearanceLevel(1000)).toBe("ANALYST");
      expect(calculateClearanceLevel(4999)).toBe("ANALYST");
    });

    it("returns SECURITY_ENGINEER for 5000+ XP", () => {
      expect(calculateClearanceLevel(5000)).toBe("SECURITY_ENGINEER");
      expect(calculateClearanceLevel(9999)).toBe("SECURITY_ENGINEER");
    });

    it("returns INCIDENT_RESPONDER for 10000+ XP", () => {
      expect(calculateClearanceLevel(10000)).toBe("INCIDENT_RESPONDER");
      expect(calculateClearanceLevel(24999)).toBe("INCIDENT_RESPONDER");
    });

    it("returns RED_TEAM for 25000+ XP", () => {
      expect(calculateClearanceLevel(25000)).toBe("RED_TEAM");
      expect(calculateClearanceLevel(49999)).toBe("RED_TEAM");
    });

    it("returns CISO for 50000+ XP", () => {
      expect(calculateClearanceLevel(50000)).toBe("CISO");
      expect(calculateClearanceLevel(100000)).toBe("CISO");
    });
  });

  describe("Campaign Progress", () => {
    it("calculates completion percentage", () => {
      const completedIds = ["lesson-01-env-secrets", "lesson-02-database-safety"];
      const percentage = getCampaignCompletionPercentage("campaign-1", completedIds);
      expect(percentage).toBe(40); // 2/5 = 40%
    });

    it("returns 0 for no completed lessons", () => {
      const percentage = getCampaignCompletionPercentage("campaign-1", []);
      expect(percentage).toBe(0);
    });

    it("returns 100 for all completed", () => {
      const allIds = [
        "lesson-01-env-secrets",
        "lesson-02-database-safety",
        "lesson-03-test-integrity",
        "lesson-04-credential-reuse",
        "lesson-05-authorization-bypass",
      ];
      const percentage = getCampaignCompletionPercentage("campaign-1", allIds);
      expect(percentage).toBe(100);
    });
  });

  describe("Campaign Progress Calculation", () => {
    it("calculates progress with mixed completion", () => {
      const lessonProgress = [
        { lessonId: "lesson-01-env-secrets", completed: true, quizScore: 100, quizCompletedAt: new Date().toISOString(), timeSpentSeconds: 100 },
        { lessonId: "lesson-02-database-safety", completed: true, quizScore: 80, quizCompletedAt: new Date().toISOString(), timeSpentSeconds: 120 },
        { lessonId: "lesson-03-test-integrity", completed: false, quizScore: 0, timeSpentSeconds: 0 },
      ];

      const progress = calculateCampaignProgress("campaign-1", lessonProgress);
      expect(progress.campaignId).toBe("campaign-1");
      expect(progress.lessons.length).toBe(5);
      expect(progress.lessons[0].completed).toBe(true);
      expect(progress.lessons[1].completed).toBe(true);
      expect(progress.lessons[2].completed).toBe(false);
      expect(progress.currentLessonIndex).toBe(2); // lesson-03 is next
      expect(progress.completed).toBe(false);
    });

    it("marks campaign completed when all lessons done", () => {
      const lessonProgress = [
        { lessonId: "lesson-01-env-secrets", completed: true, quizScore: 100, quizCompletedAt: new Date().toISOString(), timeSpentSeconds: 100 },
        { lessonId: "lesson-02-database-safety", completed: true, quizScore: 80, quizCompletedAt: new Date().toISOString(), timeSpentSeconds: 120 },
        { lessonId: "lesson-03-test-integrity", completed: true, quizScore: 90, quizCompletedAt: new Date().toISOString(), timeSpentSeconds: 110 },
        { lessonId: "lesson-04-credential-reuse", completed: true, quizScore: 85, quizCompletedAt: new Date().toISOString(), timeSpentSeconds: 130 },
        { lessonId: "lesson-05-authorization-bypass", completed: true, quizScore: 95, quizCompletedAt: new Date().toISOString(), timeSpentSeconds: 140 },
      ];

      const progress = calculateCampaignProgress("campaign-1", lessonProgress);
      expect(progress.completed).toBe(true);
      expect(progress.currentLessonIndex).toBe(4); // last lesson
      expect(progress.completedAt).toBeDefined();
    });
  });
});