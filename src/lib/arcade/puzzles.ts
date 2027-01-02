// The interpreter recognizes a small, bounded JavaScript grammar. It never runs user code.
export const trails = [
  {
    name: "First steps",
    map: "o**",
    goal: "Collect both gems. Add one more step() below the first line.",
    hint: "Each step() moves one tile right. End each call with a semicolon.",
    starter: "step();",
    lesson: "A function call runs one action. JavaScript reads these calls from top to bottom.",
  },
  {
    name: "Mind the gap",
    map: "o*_**",
    goal: "Land on every gem. jump() moves two tiles and skips a gap.",
    hint: "Step to the first gem, jump over the gap, then take one step.",
    starter: "step();",
    lesson: "Order matters. Jumping too early would skip a gem and land in the gap.",
  },
  {
    name: "On repeat",
    map: "o****",
    goal: "Use a for loop to take four steps. Change the number after <.",
    hint: "The counter starts at 0. For four steps, let i take the values 0, 1, 2 and 3.",
    starter: "for (let i = 0; i < 2; i++) {\n  step();\n}",
    lesson: "The condition is checked before every iteration. When i reaches 4, the loop stops.",
    loop: true,
  },
  {
    name: "Twin ruins",
    map: "o_**_**",
    goal: "Repeat a jump and a step twice. Put both calls inside the loop.",
    hint: "Change the body to jump(); followed by step(); on the next line.",
    starter: "for (let i = 0; i < 2; i++) {\n  jump();\n}",
    lesson: "A loop repeats the entire block in braces, in the order you wrote it.",
    loop: true,
  },
  {
    name: "The last ledge",
    map: "o**_**_**",
    goal: "Find the pattern. Use one loop and finish on the last gem.",
    hint: "Take one step before the loop. Inside, step then jump. Repeat twice, then step once more outside.",
    starter: "step();\nfor (let i = 0; i < 2; i++) {\n  step();\n}",
    lesson: "Separate setup, repeated work and the last action to solve a longer route.",
    loop: true,
  },
];

type Move = { distance: number; line: number };
export function compileTrail(source: string, loopRequired = false): Move[] {
  if (source.length > 600) throw new Error("Keep your program under 600 characters.");
  const moves: Move[] = [];
  let loop: { count: number; body: Move[] } | undefined;
  let used = false;
  for (const [index, raw] of source.split("\n").entries()) {
    const line = index + 1;
    const text = raw.split("//")[0].trim();
    if (!text) continue;
    const header = text.match(
      /^for\s*\(\s*let\s+i\s*=\s*0\s*;\s*i\s*<\s*([1-9])\s*;\s*i\+\+\s*\)\s*\{$/,
    );
    if (header) {
      if (used) throw new Error("Use a single loop for this trail.");
      used = true;
      loop = { count: Number(header[1]), body: [] };
    } else if (text === "}" && loop) {
      if (!loop.body.length) throw new Error("Put a move between the braces.");
      for (let i = 0; i < loop.count; i++) moves.push(...loop.body);
      loop = undefined;
    } else {
      const call = text.match(/^(step|jump)\s*\(\s*\)\s*;?$/);
      if (!call)
        throw new Error(
          `Line ${line} needs step(); or jump(); on its own line, or a for loop like the example. Use a count of 1 to 9.`,
        );
      (loop?.body ?? moves).push({ distance: call[1] === "jump" ? 2 : 1, line });
    }
  }
  if (loop) throw new Error("Close your loop with } on a new line.");
  if (loopRequired && !used) throw new Error("Try the for loop from the starter program.");
  if (!moves.length) throw new Error("Start with step();");
  if (moves.length > 30) throw new Error("Use 30 moves or fewer. Check the loop count.");
  return moves;
}

export type Frame = { position: number; line: number; message: string; error?: string; jump?: boolean };
export function traceTrail(source: string, stage: number): Frame[] {
  const { map, loop } = trails[stage];
  const moves = compileTrail(source, loop);
  let position = 0;
  const frames: Frame[] = [];
  for (const { distance, line } of moves) {
    const jump = distance === 2;
    const next = position + distance;
    const error =
      next >= map.length
        ? "You went past the last tile. Remove a move."
        : jump && map[position + 1] === "*"
          ? "You skipped a gem. Try a step instead."
          : map[next] === "_"
            ? "That tile is a gap. Jump over it."
            : undefined;
    position = Math.min(next, map.length - 1);
    frames.push({
      position,
      line,
      jump,
      message: `Line ${line} · ${jump ? "jump()" : "step()"} → tile ${position}`,
      error,
    });
    if (error) return frames;
  }
  if (position !== map.length - 1)
    frames[frames.length - 1].error = "The program stopped early. Add a move or check the loop count.";
  return frames;
}

export const flights = [
  {
    name: "Turn back",
    start: [0, 2, 1, 1],
    target: [1, 1, 2, 0],
    max: 1,
    hint: "reverse() reads the route from the last entry to the first.",
    lesson: "reverse() changes the order in place. The last gate becomes the first.",
  },
  {
    name: "Lead the way",
    start: [1, 2, 0, 1, 0],
    target: [2, 0, 1, 0, 1],
    max: 1,
    hint: "shift() removes the first lane. push() puts that value at the end.",
    lesson: "Combining shift() with push() rotates the array left without losing a lane.",
  },
  {
    name: "Mirror world",
    start: [0, 2, 2, 1, 0],
    target: [2, 0, 0, 1, 2],
    max: 1,
    hint: "Lane 0 becomes 2 and 2 becomes 0. Which operation subtracts each lane from 2?",
    lesson: "map() builds a new array by applying the same rule to each item.",
  },
  {
    name: "Backspin",
    start: [0, 0, 1, 2, 1],
    target: [2, 1, 0, 0, 1],
    max: 2,
    hint: "Reverse the route, then move the first item to the end.",
    lesson: "Swapping the order of two operations can change the result.",
  },
  {
    name: "Solar storm",
    start: [2, 1, 1, 0, 2, 0],
    target: [1, 2, 0, 2, 0, 1],
    max: 3,
    hint: "Move the first lane to the end twice, then reverse the list.",
    lesson: "A sequence of small transformations can rearrange a whole route.",
  },
];
export const maneuvers = ["path.reverse();", "path.push(path.shift());", "path = path.map(x => 2 - x);"];
export function navigate(start: number[], steps: number[]) {
  let path = [...start];
  for (const op of steps) {
    if (op === 0) path.reverse();
    if (op === 1) path.push(path.shift()!);
    if (op === 2) path = path.map((x) => 2 - x);
  }
  return path;
}

export const visitors = [
  { key: true, seal: false },
  { key: false, seal: true },
  { key: true, seal: true },
  { key: false, seal: false },
];
export const gates = [
  {
    name: "Two tokens",
    goal: "Only guests carrying both a key and a seal may enter.",
    answers: [false, false, true, false],
    hint: "Use && when both conditions must be true.",
    lesson: "Logical AND needs both sides to be true.",
  },
  {
    name: "Open market",
    goal: "Admit anyone with a key, a seal or both.",
    answers: [true, true, true, false],
    hint: "Use || to accept either token, including both together.",
    lesson: "Logical OR includes the case where both sides are true.",
  },
  {
    name: "Revoked seals",
    goal: "A key is required. Refuse anyone with a seal.",
    answers: [true, false, false, false],
    hint: "!seal means the guest has no seal. Combine that with key.",
    lesson: "NOT flips a Boolean. Here !seal excludes guests carrying a seal.",
  },
  {
    name: "Secret passage",
    goal: "Let in only visitors carrying neither item.",
    answers: [false, false, false, true],
    hint: "Both items must be absent. Negate each test, then combine with AND.",
    lesson: "!key && !seal is equivalent to !(key || seal).",
  },
  {
    name: "Diplomatic pass",
    goal: "Allow every seal holder and anyone without a key.",
    answers: [false, true, true, true],
    hint: "Use !key on the left and seal on the right. Either one is enough.",
    lesson: "Combining OR and NOT can express an exception to a general rule.",
  },
];
export function admit(guest: (typeof visitors)[number], rule: string[]) {
  const key = rule[0] === "key" ? guest.key : !guest.key;
  const seal = rule[2] === "seal" ? guest.seal : !guest.seal;
  return rule[1] === "&&" ? key && seal : key || seal;
}
