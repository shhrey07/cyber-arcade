import { describe, expect, it } from "vitest";
import { admit, compileTrail, flights, gates, navigate, traceTrail, trails, visitors } from "./puzzles";
import { ARCADE_GAMES, getMissionQuestions } from "./games";
import { codingGames } from "./catalog";
import { existsSync } from "node:fs";

describe("Byte Quest", () => {
  const solutions = [
    "step();\nstep();",
    "step();\njump();\nstep();",
    "for (let i = 0; i < 4; i++) {\nstep();\n}",
    "for (let i = 0; i < 2; i++) {\njump();\nstep();\n}",
    "step();\nfor (let i = 0; i < 2; i++) {\nstep();\njump();\n}\nstep();",
  ];
  trails.forEach((level, index) =>
    it("solves " + level.name, () => {
      const frames = traceTrail(solutions[index], index);
      expect(frames.at(-1)?.error).toBeUndefined();
      expect(frames.at(-1)?.position).toBe(level.map.length - 1);
      expect(frames.filter((f) => level.map[f.position] === "*")).toHaveLength(
        level.map.split("*").length - 1,
      );
      expect(traceTrail(level.starter, index).at(-1)?.error).toBeTruthy();
    }),
  );
  it("stops on the first bad move", () => {
    expect(traceTrail("jump();", 0)[0].error).toMatch(/skipped/);
    expect(traceTrail("step();\nstep();\nstep();", 1).at(-1)?.error).toMatch(/gap/);
    expect(traceTrail("step();\nstep();\nstep();", 0).at(-1)?.error).toMatch(/past/);
  });
  it.each([
    "",
    "while (true) {}",
    "step(2);",
    "for (let i = 0; i < 9; i++) {",
    "step();\n".repeat(31),
    "jump();".repeat(100),
  ])("rejects malformed or oversized programs %#", (source) => {
    expect(() => compileTrail(source)).toThrow();
  });
});

describe("Orbit Shift", () => {
  const moves = [[0], [1], [2], [0, 1], [1, 1, 0]];
  flights.forEach((flight, i) =>
    it("solves " + flight.name, () => {
      const original = [...flight.start];
      expect(moves[i].length).toBeLessThanOrEqual(flight.max);
      expect(navigate(flight.start, moves[i])).toEqual(flight.target);
      expect(flight.start).toEqual(original);
    }),
  );
});

describe("Castle Logic", () => {
  const rules = ["key && seal", "key || seal", "key && !seal", "!key && !seal", "!key || seal"];
  gates.forEach((gate, i) =>
    it("solves " + gate.name, () => {
      expect(visitors.map((guest) => admit(guest, rules[i].split(" ")))).toEqual(gate.answers);
    }),
  );
});

it("has unique game slugs, local art and questions for every quiz", () => {
  const games = [...codingGames, ...ARCADE_GAMES];
  expect(new Set(games.map((g) => g.slug)).size).toBe(games.length);
  for (const game of games) expect(existsSync("public/assets/art/" + game.slug + ".webp")).toBe(true);
  for (const game of ARCADE_GAMES)
    if (game.kind === "mission" || game.kind === "signal-snip") {
      expect(getMissionQuestions(game).length).toBeGreaterThan(0);
    }
});
