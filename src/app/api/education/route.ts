import { NextResponse } from "next/server";
import { getEducationData, getLessonsByCampaign, getLessonById } from "@/lib/education/quiz-engine";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const campaignId = searchParams.get("campaign");
    const lessonId = searchParams.get("lesson");

    const { lessons, campaigns } = getEducationData();

    if (lessonId) {
      const lesson = getLessonById(lessonId);
      if (!lesson) {
        return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
      }
      return NextResponse.json({ lesson });
    }

    if (campaignId) {
      const lessonsInCampaign = getLessonsByCampaign(campaignId);
      const campaign = campaigns.find((c) => c.id === campaignId);
      return NextResponse.json({ campaign, lessons: lessonsInCampaign });
    }

    return NextResponse.json({ campaigns, lessons });
  } catch (error) {
    console.error("Education API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}