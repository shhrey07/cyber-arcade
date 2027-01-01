import { getRuntime } from "@/lib/server/runtime";
import { PlayerProfileSchema, type PlayerProfile } from "@/lib/certificate/types";
import { renderProfilePage } from "@/lib/certificate/generator";

export const dynamic = "force-dynamic";

export async function GET() {
  const { store } = getRuntime();
  const profile = store.getPlayerProfile();
  const validated = PlayerProfileSchema.parse(profile);

  const html = renderProfilePage(validated);
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=60"
    }
  });
}