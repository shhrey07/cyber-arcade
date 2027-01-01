import { NextResponse } from "next/server";
import { getRuntime } from "@/lib/server/runtime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(): NextResponse {
  const server = getRuntime();
  return NextResponse.json({
    runs: server.store.listRecentRuns(),
    liveAvailable: server.isLiveAgentConfigured()
  }, {
    headers: { "cache-control": "no-store" }
  });
}
