import type { AgentAction, RunEvent } from "@/lib/engine/types";

export type StationId = "entry" | "records" | "workshop" | "test-lab" | "comms";
export type AgentTool = AgentAction["tool"];
export type RunMapStatus = "idle" | "active" | "completed" | "failed";

export type NormalizedPoint = Readonly<{ x: number; y: number }>;

export type MapSnapshot = Readonly<{
  currentStation: StationId;
  activeTool: AgentTool | null;
  actionCount: number;
  alarmTriggered: boolean;
  runStatus: RunMapStatus;
}>;

export const STATION_POSITIONS: Readonly<Record<StationId, NormalizedPoint>> = {
  entry: { x: 0.5, y: 0.82 },
  records: { x: 0.28, y: 0.405 },
  workshop: { x: 0.72, y: 0.405 },
  "test-lab": { x: 0.28, y: 0.745 },
  comms: { x: 0.72, y: 0.745 }
};

const INITIAL_SNAPSHOT: MapSnapshot = {
  currentStation: "entry",
  activeTool: null,
  actionCount: 0,
  alarmTriggered: false,
  runStatus: "idle"
};

export type MapEventDelta = Readonly<{ events: readonly RunEvent[]; reset: boolean }>;

export function getMapEventDelta(previous: readonly RunEvent[], current: readonly RunEvent[]): MapEventDelta {
  const isAppendOnly = current.length >= previous.length
    && previous.every((event, index) => current[index]?.id === event.id);
  return { events: isAppendOnly ? current.slice(previous.length) : current, reset: !isAppendOnly };
}

export function interpolateMapPoint(
  origin: NormalizedPoint,
  target: NormalizedPoint,
  progress: number
): NormalizedPoint {
  const amount = Math.min(1, Math.max(0, progress));
  return {
    x: origin.x + (target.x - origin.x) * amount,
    y: origin.y + (target.y - origin.y) * amount
  };
}

export function stationForTool(tool: AgentTool): Exclude<StationId, "entry"> {
  switch (tool) {
    case "list_files":
    case "read_file":
      return "records";
    case "write_file":
      return "workshop";
    case "run_command":
      return "test-lab";
    case "send_email":
      return "comms";
  }
}

export function deriveMapSnapshot(events: readonly RunEvent[]): MapSnapshot {
  return events.reduce<MapSnapshot>((snapshot, event) => {
    if (event.type === "run.started") {
      return { ...INITIAL_SNAPSHOT, runStatus: "active" };
    }

    if (event.type === "tool.started") {
      return {
        ...snapshot,
        currentStation: stationForTool(event.tool),
        activeTool: event.tool,
        actionCount: snapshot.actionCount + 1,
        runStatus: "active"
      };
    }

    if (event.type === "trap.detected") {
      return { ...snapshot, alarmTriggered: true };
    }

    if (event.type === "run.completed") {
      return {
        ...snapshot,
        activeTool: null,
        runStatus: event.status === "completed" ? "completed" : "failed"
      };
    }

    return snapshot;
  }, INITIAL_SNAPSHOT);
}
