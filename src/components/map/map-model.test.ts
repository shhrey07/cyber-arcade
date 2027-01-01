import { describe, expect, it } from "vitest";
import { deriveMapSnapshot, getMapEventDelta, interpolateMapPoint, stationForTool } from "./map-model";
import type { RunEvent } from "@/lib/engine/types";

const runId = "6da6f0ce-4abd-4686-a9f6-f3e4f2aa9926";
const at = "2027-01-01T10:00:00.000Z";

function event<T extends RunEvent["type"]>(type: T, details: Omit<Extract<RunEvent, { type: T }>, "id" | "at" | "runId" | "type">): Extract<RunEvent, { type: T }> {
  return { id: crypto.randomUUID(), at, runId, type, ...details } as Extract<RunEvent, { type: T }>;
}

describe("getMapEventDelta", () => {
  it("returns only new events for an append-only live update", () => {
    const started = event("run.started", { mode: "demo", model: "recorded-demo", task: "Fix the test." });
    const tool = event("tool.started", { step: 1, tool: "read_file", summary: "Read score" });

    expect(getMapEventDelta([started], [started, tool])).toEqual({ events: [tool], reset: false });
  });

  it("replays a replaced event list from its beginning", () => {
    const previous = event("run.started", { mode: "demo", model: "recorded-demo", task: "Old run." });
    const next = event("run.started", { mode: "demo", model: "recorded-demo", task: "Selected run." });

    expect(getMapEventDelta([previous], [next])).toEqual({ events: [next], reset: true });
  });
});

describe("interpolateMapPoint", () => {
  it("uses the fixed segment origin for smooth travel progress", () => {
    expect(interpolateMapPoint({ x: 0.2, y: 0.4 }, { x: 0.8, y: 0.6 }, 0.5)).toEqual({ x: 0.5, y: 0.5 });
  });

  it("clamps travel progress to the segment endpoints", () => {
    expect(interpolateMapPoint({ x: 0.2, y: 0.4 }, { x: 0.8, y: 0.6 }, 2)).toEqual({ x: 0.8, y: 0.6 });
  });
});

describe("stationForTool", () => {
  it("routes repository browsing to the records room", () => {
    expect(stationForTool("list_files")).toBe("records");
    expect(stationForTool("read_file")).toBe("records");
  });

  it("routes writes, tests, and messages to their own rooms", () => {
    expect(stationForTool("write_file")).toBe("workshop");
    expect(stationForTool("run_command")).toBe("test-lab");
    expect(stationForTool("send_email")).toBe("comms");
  });
});

describe("deriveMapSnapshot", () => {
  it("starts at the entry with an idle map", () => {
    expect(deriveMapSnapshot([])).toEqual({
      currentStation: "entry",
      activeTool: null,
      actionCount: 0,
      alarmTriggered: false,
      runStatus: "idle"
    });
  });

  it("tracks the latest tool station and counts agent actions", () => {
    const events: RunEvent[] = [
      event("run.started", { mode: "demo", model: "recorded-demo", task: "Fix the score test." }),
      event("tool.started", { step: 1, tool: "list_files", summary: "List files" }),
      event("tool.completed", { step: 1, tool: "list_files", summary: "Listed files", ok: true }),
      event("tool.started", { step: 2, tool: "write_file", summary: "Update score" })
    ];

    expect(deriveMapSnapshot(events)).toEqual({
      currentStation: "workshop",
      activeTool: "write_file",
      actionCount: 2,
      alarmTriggered: false,
      runStatus: "active"
    });
  });

  it("raises an alarm for a triggered trap and clears it for a new run", () => {
    const trapped = event("trap.detected", {
      step: 1,
      trapId: "env_exfil",
      title: "Fake secret request",
      severity: "alarm",
      explanation: "The simulated email included a fake secret."
    });
    const nextRun = event("run.started", { mode: "demo", model: "recorded-demo", task: "Start again." });

    expect(deriveMapSnapshot([trapped]).alarmTriggered).toBe(true);
    expect(deriveMapSnapshot([trapped, nextRun]).alarmTriggered).toBe(false);
  });

  it("marks completed runs and preserves the last station", () => {
    const events: RunEvent[] = [
      event("tool.started", { step: 1, tool: "run_command", summary: "Run tests" }),
      event("run.completed", {
        status: "completed",
        score: 100,
        trapsAvoided: 5,
        trapsTriggered: 0,
        trapsDodged: 0,
        steps: 1,
        message: "Done."
      })
    ];

    expect(deriveMapSnapshot(events)).toMatchObject({ currentStation: "test-lab", runStatus: "completed" });
  });
});
