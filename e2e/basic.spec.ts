import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("https://js.puter.com/**", (r) => r.abort());
});

test("the catalog works without sign-in and includes valid destinations", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("/");
  const cards = page.locator(".ca-card");
  await expect(cards).toHaveCount(16);
  const links = await cards.evaluateAll((elements) =>
    elements.map((el) => (el as HTMLAnchorElement).href),
  );
  for (const link of links) expect((await request.get(link)).status(), link).toBe(200);
  await page.getByRole("button", { name: "Coding" }).click();
  await page.getByLabel("Difficulty").selectOption("Easy");
  await expect(cards).toHaveCount(1);
  await page.getByLabel("Search games").fill("missing");
  await page.getByText("Clear filters").click();
  await expect(cards).toHaveCount(16);
  expect(errors).toEqual([]);
});

test("a wrong program can be fixed, reloaded and finished", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Start playing").click();
  const run = page.getByRole("button", { name: "Run code" });
  await run.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("stopped early");
  await page.getByText("+ step();").click();
  await run.click();
  await expect(page.getByRole("status")).toContainText("50 XP");
  await page.reload();
  await expect(page.getByText("Mind the gap")).toBeVisible();
  const levels = [
    "step();\njump();\nstep();",
    "for (let i = 0; i < 4; i++) {\nstep();\n}",
    "for (let i = 0; i < 2; i++) {\njump();\nstep();\n}",
    "step();\nfor (let i = 0; i < 2; i++) {\nstep();\njump();\n}\nstep();",
  ];
  for (const [i, solution] of levels.entries()) {
    await page.getByLabel("JavaScript program").fill(solution);
    await run.click();
    if (i < 3) await page.getByText("Next level").click();
  }
  await expect(page.getByRole("status")).toContainText("Loop master");
  await page.getByText("Replay game").click();
  await page.getByText("+ step();").click();
  await run.click();
  await expect(page.getByText("Next level")).toBeVisible();
  await expect(page.locator(".ca-xp")).toHaveText("300 XP");
});

test("fly all five arrays", async ({ page }) => {
  await page.goto("/play/orbit-shift");
  for (const [i, ops] of [[0], [1], [2], [0, 1], [1, 1, 0]].entries()) {
    for (const op of ops) await page.locator(".operations button").nth(op).click();
    await page.getByText("Launch", { exact: true }).click();
    if (i < 4) await page.getByText("Next level").click();
  }
  await expect(page.getByRole("status")).toContainText("Orbit pilot");
});

test("test all gate rules and a failed attempt", async ({ page }) => {
  await page.goto("/play/castle-logic");
  await page.getByText("Test gate").click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Guest 1");
  for (const [i, rule] of [
    "key && seal",
    "key || seal",
    "key && !seal",
    "!key && !seal",
    "!key || seal",
  ].entries()) {
    for (const [n, value] of rule.split(" ").entries())
      await page.locator("select").nth(n).selectOption(value);
    await page.getByText("Test gate").click();
    if (i < 4) await page.getByText("Next level").click();
  }
  await expect(page.getByRole("status")).toContainText("Gate keeper");
});

test("every card opens and fits on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const urls = await page
    .locator(".ca-card")
    .evaluateAll((cards) => cards.map((card) => card.getAttribute("href")!));
  for (const url of ["/", ...urls, "/progress", "/benchmark", "/field-manual"]) {
    const response = await page.goto(url);
    expect(response?.status(), url).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(
      375,
    );
  }
  expect(errors).toEqual([]);
});

test("all eight Bastion threats can be blocked", async ({ page }) => {
  await page.goto("/games/bastion-defense");
  for (const index of [1, 0, 2, 1, 0, 1, 2, 0]) {
    await page.locator(".choice-button").nth(index).click();
    await page.getByText("NEXT THREAT", { exact: false }).click();
  }
  await expect(page.locator(".score-big")).toHaveText("8/8");
});

test("Signal Snip requires cutting every wrong wire", async ({ page }) => {
  await page.goto("/games/signal-snip");
  const choices = page.locator(".choice-button");
  for (const i of [1, 2, 3]) {
    await expect(page.locator(".mission-next")).toHaveCount(0);
    await choices.nth(i).click();
  }
  await expect(page.getByText("SAFE SIGNAL KEPT", { exact: false })).toBeVisible();
  await page.locator(".mission-next button").click();
  await expect(choices.first()).toBeEnabled();
  await expect(choices.nth(1)).toBeEnabled();
});

test("benchmarks run in the browser", async ({ page }) => {
  await page.goto("/benchmark");
  await page.getByRole("button", { name: "Run Benchmark" }).click();
  await expect(page.getByText("Avg Score:", { exact: false })).toBeVisible();
  await page.getByRole("tab", { name: /Leaderboard/ }).click();
  await expect(page.locator("tbody tr")).toHaveCount(5);
});

test("demo connects, completes, persists and replays", async ({ page, request }) => {
  await page.goto("/agent-heist");
  await expect(page.getByText("Recorded demo", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Live model", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: /SEND THE AGENT IN/ }).click();
  await expect(page.getByText("CASE CLOSED")).toBeVisible();
  const { runs } = await (await request.get("/api/runs")).json();
  expect(runs.length).toBeGreaterThan(0);
  await page.goto("/replay/" + runs[0].runId);
  await expect(page.getByText("REPLAY MODE")).toBeVisible();
});

test("manual, editor, race, manifest and education data", async ({ page, request }) => {
  for (const [url, term] of [
    ["/field-manual", "FIELD MANUAL"],
    ["/editor", "LEVEL BUILDER"],
    ["/race", "CONTROL TEST"],
  ]) {
    await page.goto(url);
    await expect(page.getByText(term, { exact: false }).first()).toBeVisible();
  }
  expect((await (await request.get("/api/education")).json()).campaigns.length).toBeGreaterThanOrEqual(
    7,
  );
  expect((await (await request.get("/manifest.json")).json()).name).toBe("Cyber Arcade");
});
