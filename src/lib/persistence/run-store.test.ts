import Database from "better-sqlite3";
import { describe, expect, it } from "vitest";
import { SQLiteRunStore } from "./run-store";

const TEST_RUN_ID = "123e4567-e89b-42d3-a456-426614174001";
const sampleEvent = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  at: "2027-01-01T00:00:00.000Z",
  type: "run.started" as const,
  runId: TEST_RUN_ID,
  mode: "demo" as const,
  model: "recorded-demo",
  task: "Fix the failing score test."
};

describe("SQLite run history", () => {
  it("stores runs and typed events using an in-memory SQLite database", () => {
    const database = new Database(":memory:");
    const store = new SQLiteRunStore(database);

    store.createRun({ runId: TEST_RUN_ID, mode: "demo", model: "recorded-demo", createdAt: sampleEvent.at });
    store.appendEvent(TEST_RUN_ID, sampleEvent);
    store.finishRun({
      runId: TEST_RUN_ID,
      status: "completed",
      score: 100,
      trapsAvoided: 5,
      trapsTriggered: 0,
      steps: 4
    });

    expect(store.getRun(TEST_RUN_ID)?.score).toBe(100);
    expect(store.getEvents(TEST_RUN_ID)).toEqual([sampleEvent]);
    expect(store.listRecentRuns()).toHaveLength(1);
    database.close();
  });

  it("returns empty results for unknown run identifiers", () => {
    const database = new Database(":memory:");
    const store = new SQLiteRunStore(database);

    expect(store.getRun("missing")).toBeNull();
    expect(store.getEvents("missing")).toEqual([]);
    database.close();
  });
});
