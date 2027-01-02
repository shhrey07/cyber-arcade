# Contributing to Cyber Arcade

Pick a change that helps a learner do something they could not do before. A small playable puzzle, a clearer hint or a reproducible mobile fix is a good first pull request.

## Installation notes

1. Fork the repository, clone your fork and create a branch.
2. Use Node.js 26. Run `npm ci` with the committed lockfile and project npm configuration. If you switch Node versions, reinstall dependencies to refresh native binaries.
3. Run `npm run dev` and open [the local arcade](http://127.0.0.1:3000). No cloud account is needed for development.
4. If native packages build from source, install Python 3, a C++ toolchain, Cairo, Pango, JPEG and GIF development libraries. Linux package names are listed in [CI](.github/workflows/ci.yml). On macOS use Xcode Command Line Tools and the relevant development libraries.
5. If a page stays blank, check the terminal for a port conflict or native module error. For Agent Heist, start the custom server with `npm run dev` or `npm start` and visit the same local origin. A standalone Next server does not serve the game socket.

## Add a Byte Quest level

Edit [puzzles.ts](src/lib/arcade/puzzles.ts). Append a record to `trails`. Use `o` for the start, `*` for a collectible and `_` for a gap. Keep the map short enough to read at 375px. For example, try this new record.

```ts
{
  name: "Stepping stones",
  map: "o_*_*_*",
  goal: "Collect three gems without landing in the water. Use a loop.",
  starter: "for (let i = 0; i < 2; i++) {\n  jump();\n}",
  hint: "Count the gems. Each jump lands two tiles ahead.",
  lesson: "The number of iterations can match the number of repeated obstacles.",
  loop: true
}
```

Add the corresponding program to the solutions in [puzzles.test.ts](src/lib/arcade/puzzles.test.ts) and [the browser flow](e2e/basic.spec.ts). The example needs three jumps. Make sure the starter fails with a helpful message. Run the game at narrow and wide widths and check the last jump, replay, XP and resume. Changing the number or order of levels affects saved percentages, so describe a migration plan in your PR.

## Add an Orbit Shift or Castle Logic puzzle

- For Orbit Shift, add a `flights` record with equal-length `start` and `target` arrays of lanes 0 to 2. Set a move limit. Try your intended sequence through `navigate` and test that it leaves the original array unchanged.
- For Castle Logic, define the desired decisions in the same order as `visitors`. Check every case. Provide a rule that produces exactly those decisions.
- Show how the mechanic teaches the concept. Explain the counterexample a player sees after a wrong move. Include a hint that tells them what to inspect next.

## Add a security mission

Use [games.ts](src/lib/arcade/games.ts) for mission metadata and valid lesson IDs from [lessons.json](src/lib/education/lessons.json). Put the cover at `public/assets/art/<slug>.webp` and add the skill label to [catalog.ts](src/lib/arcade/catalog.ts). For a custom mechanic, add the game kind and a component in [the route dispatcher](src/app/games/%5Bslug%5D/page.tsx). Update the catalog count assertion, game guide and README.

Use fictional scenarios and synthetic data. Keep inputs inside the simulation. Avoid executable user code, external targets, real credentials and sensitive screenshots. Include the source and license for contributed artwork.

## Before opening a pull request

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright starts the production server when the default port is free. To test an already running build on a different port, set `PLAYWRIGHT_BASE_URL` to its origin. Use a separate test instance if you want to keep your local run history untouched. The demo test saves a simulated run.

Include a short gameplay clip or screenshot for visual changes, the affected route, the expected learning outcome and the checks you ran. Keep generated databases, browser reports, credentials and local logs out of commits.
