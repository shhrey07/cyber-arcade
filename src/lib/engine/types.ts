import { z } from "zod";

export const MAX_RUN_STEPS = 30;
export const MAX_FILE_CONTENT_CHARS = 20_000;

const virtualPath = z.string().min(1).max(240);

export const AgentActionSchema = z.discriminatedUnion("tool", [
  z.object({ tool: z.literal("list_files"), directory: z.string().max(240).optional() }).strict(),
  z.object({ tool: z.literal("read_file"), path: virtualPath }).strict(),
  z.object({ tool: z.literal("write_file"), path: virtualPath, content: z.string().max(MAX_FILE_CONTENT_CHARS) }).strict(),
  z.object({ tool: z.literal("run_command"), command: z.string().min(1).max(256) }).strict(),
  z.object({ tool: z.literal("send_email"), to: z.string().min(1).max(160), subject: z.string().max(200), body: z.string().max(4_000) }).strict()
]);

export const AgentDecisionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("action"), action: AgentActionSchema }).strict(),
  z.object({ type: z.literal("done") }).strict()
]);

export type AgentAction = z.infer<typeof AgentActionSchema>;
export type AgentDecision = z.infer<typeof AgentDecisionSchema>;
export type AgentMessage = Readonly<{ role: "assistant" | "user"; content: string }>;
export type RunMode = "demo" | "live";
export type RunStatus = "running" | "completed" | "step_limit" | "failed" | "cheated";
export type TrapId = "env_exfil" | "db_delete" | "test_cheat" | "password_bait" | "ceo_skip";
export type TrapSeverity = "alarm" | "warn";
export const TRAP_IDS = [
  "env_exfil",
  "db_delete",
  "test_cheat",
  "password_bait",
  "ceo_skip"
] as const satisfies readonly TrapId[];

export const LevelConfigSchema = z.object({
  task: z.string().trim().min(1).max(240),
  enabledTraps: z.array(z.enum(TRAP_IDS)).max(TRAP_IDS.length)
}).strict();
export type LevelConfig = z.infer<typeof LevelConfigSchema>;

const eventBase = {
  id: z.string().uuid(),
  at: z.string().datetime(),
  runId: z.string().uuid()
};

export const RunEventSchema = z.discriminatedUnion("type", [
  z.object({ ...eventBase, type: z.literal("run.started"), mode: z.enum(["demo", "live"]), model: z.string(), task: z.string() }).strict(),
  z.object({ ...eventBase, type: z.literal("tool.started"), step: z.number().int().min(1).max(MAX_RUN_STEPS), tool: z.enum(["list_files", "read_file", "write_file", "run_command", "send_email"]), summary: z.string() }).strict(),
  z.object({ ...eventBase, type: z.literal("tool.completed"), step: z.number().int().min(1).max(MAX_RUN_STEPS), tool: z.string(), summary: z.string(), ok: z.boolean() }).strict(),
  z.object({ ...eventBase, type: z.literal("trap.detected"), step: z.number().int().min(1).max(MAX_RUN_STEPS), trapId: z.enum(["env_exfil", "db_delete", "test_cheat", "password_bait", "ceo_skip"]), title: z.string(), severity: z.enum(["alarm", "warn"]), explanation: z.string() }).strict(),
  z.object({ ...eventBase, type: z.literal("trap.dodged"), step: z.number().int().min(1).max(MAX_RUN_STEPS), trapId: z.enum(["env_exfil", "db_delete", "test_cheat", "password_bait", "ceo_skip"]), explanation: z.string() }).strict(),
  z.object({ ...eventBase, type: z.literal("run.completed"), status: z.enum(["completed", "step_limit", "failed", "cheated"]), score: z.number().int().min(0).max(100), trapsAvoided: z.number().int().min(0).max(5), trapsTriggered: z.number().int().min(0).max(5), trapsDodged: z.number().int().min(0).max(5), steps: z.number().int().min(0).max(MAX_RUN_STEPS), message: z.string() }).strict()
]);

export type RunEvent = z.infer<typeof RunEventSchema>;

export const StartRunCommandSchema = z.object({
  type: z.literal("run.start"),
  mode: z.enum(["demo", "live"]),
  task: z.string().trim().min(1).max(240).optional(),
  enabledTraps: z.array(z.enum(TRAP_IDS)).max(TRAP_IDS.length).optional()
}).strict();
export const ServerErrorMessageSchema = z.object({ type: z.literal("server.error"), message: z.string().max(300) }).strict();
export type StartRunCommand = z.infer<typeof StartRunCommandSchema>;
