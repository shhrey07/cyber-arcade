import { NextResponse } from "next/server";
import { getRuntime } from "@/lib/server/runtime";
import { getEducationData, calculateCampaignProgress, getCampaignCompletionPercentage } from "@/lib/education/quiz-engine";
import { PlayerProfileSchema, type PlayerProfile } from "@/lib/certificate/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { store } = getRuntime();
    const profile = store.getPlayerProfile();
    const validatedProfile = PlayerProfileSchema.parse(profile);

    const { campaigns, lessons: allLessons } = getEducationData();

    const completedLessonIds = validatedProfile.fieldManualNotes
      .filter((n) => n.quizScore >= 70)
      .map((n) => n.lessonId);

    const campaignProgress = campaigns.map((campaign) => {
      const lessonIds = campaign.lessons;
      const lessons = lessonIds.map((id) => allLessons.find((l) => l.id === id)).filter(Boolean);
      const progress = calculateCampaignProgress(campaign.id,
        validatedProfile.fieldManualNotes.map((n) => ({
          lessonId: n.lessonId,
          completed: n.quizScore >= 70,
          quizScore: n.quizScore,
          quizCompletedAt: n.timestamp,
          timeSpentSeconds: 0,
        }))
      );
      return {
        campaignId: campaign.id,
        name: campaign.name,
        description: campaign.description,
        levels: campaign.levels,
        completionPercentage: getCampaignCompletionPercentage(campaign.id, completedLessonIds),
        currentLessonIndex: progress.currentLessonIndex,
        completed: progress.completed,
        lessons: progress.lessons.map((lp) => ({
          ...lp,
          title: lessons.find((l): l is typeof lessons[0] => l !== undefined && l.id === lp.lessonId)?.title ?? "",
        })),
      };
    });

    return NextResponse.json({
      profile: {
        playerName: validatedProfile.playerName,
        xp: validatedProfile.xp,
        clearanceLevel: validatedProfile.clearanceLevel,
        totalTrapsDodged: validatedProfile.totalTrapsDodged,
        totalTrapsTriggered: validatedProfile.totalTrapsTriggered,
        badges: validatedProfile.badges,
        streaks: validatedProfile.streaks,
        certificatesCount: validatedProfile.certificates.length,
      },
      campaignProgress,
    });
  } catch (error) {
    console.error("Progress API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}