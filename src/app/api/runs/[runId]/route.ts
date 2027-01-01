import { NextResponse } from "next/server";
import { z } from "zod";
import { getRuntime } from "@/lib/server/runtime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const runIdSchema = z.string().uuid();

type RouteContext = Readonly<{ params: Promise<{ runId: string }> }>;

export async function GET(_request: Request, context: RouteContext): Promise<NextResponse> {
  const { runId: untrustedRunId } = await context.params;
  const validation = runIdSchema.safeParse(untrustedRunId);
  if (!validation.success) {
    return NextResponse.json({ error: "That run identifier is invalid." }, { status: 400 });
  }

  const runtime = getRuntime();
  const run = runtime.store.getRun(validation.data);
  if (!run) return NextResponse.json({ error: "Run not found." }, { status: 404 });

  return NextResponse.json({ run, events: runtime.store.getEvents(validation.data) }, {
    headers: { "cache-control": "no-store" }
  });
}
