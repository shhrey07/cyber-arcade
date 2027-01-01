import { mkdirSync } from "node:fs";
import { join } from "node:path";
import Database from "better-sqlite3";
import { SQLiteRunStore } from "../persistence/run-store";
import { createLiveAgentAdapterFromEnv, isLiveAgentConfigured } from "../engine/provider";

export type ServerRuntime = Readonly<{
  store: SQLiteRunStore;
  isLiveAgentConfigured: () => boolean;
  createLiveAdapter: () => ReturnType<typeof createLiveAgentAdapterFromEnv>;
}>;

type RuntimeGlobal = typeof globalThis & { __agentHeistRuntime?: ServerRuntime };

export function initializeRuntime(projectDirectory = process.cwd()): ServerRuntime {
  const sharedGlobal = globalThis as RuntimeGlobal;
  if (sharedGlobal.__agentHeistRuntime) return sharedGlobal.__agentHeistRuntime;

  const dataDirectory = join(projectDirectory, ".data");
  mkdirSync(dataDirectory, { recursive: true });
  const database = new Database(join(dataDirectory, "agent-heist.sqlite"));
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");

  const runtime: ServerRuntime = Object.freeze({
    store: new SQLiteRunStore(database),
    isLiveAgentConfigured: () => isLiveAgentConfigured(),
    createLiveAdapter: () => createLiveAgentAdapterFromEnv()
  });
  sharedGlobal.__agentHeistRuntime = runtime;
  return runtime;
}

export function getRuntime(): ServerRuntime {
  const sharedGlobal = globalThis as RuntimeGlobal;
  return sharedGlobal.__agentHeistRuntime ?? initializeRuntime();
}
