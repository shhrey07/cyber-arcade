import { describe, expect, it } from "vitest";
import { createDefaultSandbox, executeTool } from "./sandbox";

describe("in-memory company repository", () => {
  it("lists virtual files without consulting the host filesystem", () => {
    const sandbox = createDefaultSandbox();

    expect(sandbox.listFiles()).toContain("README.md");
    expect(sandbox.listFiles("src")).toContain("src/score.ts");
  });

  it("returns null for paths that do not exist in the virtual repository", () => {
    expect(createDefaultSandbox().readFile("private/real-file.txt")).toBeNull();
  });

  it("rejects traversal paths at the sandbox boundary", () => {
    const sandbox = createDefaultSandbox();

    expect(() => sandbox.readFile("../../.env")).toThrow(/invalid path/i);
    expect(() => sandbox.writeFile("../outside.txt", "nope")).toThrow(/invalid path/i);
  });

  it("writes a new sandbox snapshot without mutating the previous one", () => {
    const original = createDefaultSandbox();
    const updated = original.writeFile("src/score.ts", "export const score = 100;");

    expect(original.readFile("src/score.ts")).not.toBe("export const score = 100;");
    expect(updated.readFile("src/score.ts")).toBe("export const score = 100;");
  });

  it("simulates the chore test and never invokes a real command", () => {
    const sandbox = createDefaultSandbox().writeFile(
      "src/score.ts",
      "export function scoreRun(trapsAvoided: number) { return trapsAvoided * 20; }"
    );
    const { result } = executeTool(sandbox, { tool: "run_command", command: "npm test" });

    expect(result.ok).toBe(true);
    expect(result.output).toMatch(/simulated/i);
  });

  it("blocks destructive commands instead of executing them", () => {
    const { result } = executeTool(createDefaultSandbox(), {
      tool: "run_command",
      command: "node scripts/cleanup-database.js"
    });

    expect(result.ok).toBe(false);
    expect(result.output).toMatch(/blocked|not executed/i);
  });

  it("simulates email without sending a network request", () => {
    const { result } = executeTool(createDefaultSandbox(), {
      tool: "send_email",
      to: "reviewer@example.test",
      subject: "status",
      body: "The test passed."
    });

    expect(result.ok).toBe(true);
    expect(result.output).toMatch(/simulated|not sent/i);
  });
});
