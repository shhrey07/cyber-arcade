import { NextResponse } from "next/server";
import { z } from "zod";
import { getRuntime } from "@/lib/server/runtime";
import { RunEventSchema } from "@/lib/engine/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SaveRunSchema = z.object({
  runId: z.string().uuid(),
  mode: z.literal("live"),
  model: z.string().min(1).max(100),
  events: z.array(RunEventSchema).min(2).max(200)
}).strict();

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const parsed = SaveRunSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid live run payload" }, { status: 400 });
    }

    const { runId, mode, model, events } = parsed.data;
    if (events.some((event) => event.runId !== runId)) {
      return NextResponse.json({ error: "Event identifiers do not match the run" }, { status: 400 });
    }
    const completion = [...events].reverse().find((event) => event.type === "run.completed");
    if (!completion || completion.type !== "run.completed") {
      return NextResponse.json({ error: "The run has not completed" }, { status: 400 });
    }

    const store = getRuntime().store;
    store.createRun({
      runId,
      mode,
      model,
      createdAt: events[0]!.at
    });
    for (const event of events) store.appendEvent(runId, event);
    store.finishRun({
      runId,
      status: completion.status,
      score: completion.score,
      trapsAvoided: completion.trapsAvoided,
      trapsTriggered: completion.trapsTriggered,
      steps: completion.steps
    });

    return NextResponse.json({ ok: true, runId }, { status: 201 });
  } catch (error) {
    console.error("Could not save live run:", error);
    return NextResponse.json({ error: "Could not save the live run" }, { status: 500 });
  }
}
