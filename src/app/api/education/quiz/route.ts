import { NextResponse } from "next/server";
import { submitQuiz, calculateXPFromQuiz, getQuizQuestions, getLessonById } from "@/lib/education/quiz-engine";
import { getRuntime } from "@/lib/server/runtime";
import { PlayerProfileSchema, type PlayerProfile } from "@/lib/certificate/types";

export const dynamic = "force-dynamic";

interface SubmitQuizBody {
  lessonId: string;
  answers: { questionId: string; selectedIndex: number }[];
}

export async function POST(request: Request) {
  try {
    const body: SubmitQuizBody = await request.json();
    const { lessonId, answers } = body;

    if (!lessonId || !answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: "Invalid request: lessonId and answers[] required" }, { status: 400 });
    }

    const lesson = getLessonById(lessonId);
    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const quizResult = submitQuiz(lessonId, answers);
    const xpEarned = calculateXPFromQuiz(quizResult);

    // Update player profile
    const { store } = getRuntime();
    const profile = store.getPlayerProfile();
    const validatedProfile = PlayerProfileSchema.parse(profile);

    // Check if this lesson was already completed
    const alreadyCompleted = validatedProfile.fieldManualNotes.some((note) => note.lessonId === lessonId);

    const updatedNotes = alreadyCompleted
      ? validatedProfile.fieldManualNotes.map((note) =>
          note.lessonId === lessonId
            ? { ...note, quizScore: quizResult.score, timestamp: quizResult.completedAt }
            : note
        )
      : [
          ...validatedProfile.fieldManualNotes,
          {
            lessonId,
            title: lesson.title,
            timestamp: quizResult.completedAt,
            quizScore: quizResult.score,
          },
        ];

    const newXP = validatedProfile.xp + (alreadyCompleted ? 0 : xpEarned);
    const newClearanceLevel = newXP >= 50000
      ? "CISO"
      : newXP >= 25000
        ? "RED_TEAM"
        : newXP >= 10000
          ? "INCIDENT_RESPONDER"
          : newXP >= 5000
            ? "SECURITY_ENGINEER"
            : "ANALYST";

    const updatedProfile: PlayerProfile = {
      ...validatedProfile,
      xp: newXP,
      clearanceLevel: newClearanceLevel,
      fieldManualNotes: updatedNotes,
      streaks: {
        ...validatedProfile.streaks,
        current: validatedProfile.streaks.current + 1,
        longest: Math.max(validatedProfile.streaks.longest, validatedProfile.streaks.current + 1),
        lastActiveDate: new Date().toISOString(),
      },
    };

    store.updatePlayerProfile(updatedProfile);

    return NextResponse.json({
      quizResult,
      xpEarned: alreadyCompleted ? 0 : xpEarned,
      newXP: updatedProfile.xp,
      newClearanceLevel: updatedProfile.clearanceLevel,
      streak: updatedProfile.streaks,
    });
  } catch (error) {
    console.error("Quiz submission error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}