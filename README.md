# Cyber Arcade

**Learn to code by playing short browser games.** Write a program, watch a robot follow it and fix the line that sent it into a gap. Then try steering a spaceship with arrays or guarding a castle with Boolean logic.

[Quick start](#quick-start) · [Game guide](GAMES.md) · [Contribute a level](CONTRIBUTING.md) · [Report a bug](https://github.com/shhrey07/cyber-arcade/issues/new/choose)

![Byte Quest gameplay showing a robot collecting three gems with step, jump and step](docs/screenshots/byte-quest.gif)

The library contains **16 games and missions**. Three coding games have five levels each. The other 13 cover cybersecurity through short scenarios, visual puzzles and a simulated agent run. The coding games work without a login or API key.

## Quick start

Use **Node.js 26** and npm. Native SQLite and Canvas dependencies may require a compiler and graphics libraries. See [installation notes](CONTRIBUTING.md#installation-notes).

```sh
git clone https://github.com/shhrey07/cyber-arcade.git
cd cyber-arcade
npm ci
npm run dev
```

Open [the arcade](http://127.0.0.1:3000) and choose **Start playing**. Add one more `step();` below the first line, then press **Run code**. On a phone, tap the command shortcuts.

To run an optimized build, stop the development server and run `npm run build` followed by `npm start`. The custom server handles Agent Heist on `/ws`. If the default port is busy, try `PORT=3217 npm run dev` on macOS or Linux and use that port in the URL.

## Pick your first game

| Game | What you do | What you learn |
| --- | --- | --- |
| [Byte Quest](http://127.0.0.1:3000/play/byte-quest) | Collect gems without falling through the ruins | Function calls, sequencing and counted loops |
| [Orbit Shift](http://127.0.0.1:3000/play/orbit-shift) | Rewrite a flight path to hit every ring | Array order, rotation and mapping |
| [Castle Logic](http://127.0.0.1:3000/play/castle-logic) | Test one gate rule against four visitors | AND, OR and NOT |
| [Signal Snip](http://127.0.0.1:3000/games/signal-snip) | Eliminate every incorrect answer | Careful reasoning about security decisions |

Game links above use the local server. [Browse the full catalog](GAMES.md) for the other missions.

![Cyber Arcade game library with game search, difficulty and subject filters](docs/screenshots/arcade-library.webp)

## How it works

- **Code execution.** Byte Quest parses a small JavaScript subset. It supports one move per line and a single bounded `for` loop. The interpreter never evaluates arbitrary JavaScript. Orbit Shift and Castle Logic use fixed operations you can combine.
- **Feedback.** Watch each movement, inspect the lane that missed a ring or see which guest broke a rule. Hints and retries are free. Each coding game awards 50 XP per new level and 100 XP for the last one.
- **Progress.** The arcade stores scores and badges in your browser. The Field Manual and Agent Heist use a separate SQLite database under `.data/` on the server. Clearing browser data removes your arcade progress.
- **Optional features.** The recorded Agent Heist demo works locally. Live mode uses Puter sign-in and needs a network connection. Benchmark Arena runs the recorded agent and keeps up to 50 results in this browser.
- **Deployment.** This is a local-first app. The server uses a shared profile and run history, and the demo socket checks for loopback origins. Use fictional data. Before public multi-user hosting, isolate accounts, runs and profiles and configure trusted origins. Completion certificates are game souvenirs.

## Develop

| Command | Purpose |
| --- | --- |
| `npm test` | Run puzzle, education, agent and SQLite tests |
| `npm run typecheck` | Check TypeScript |
| `npm run lint` | Check source quality |
| `npm run build` | Build the Next.js app |
| `npx playwright install chromium` | Install the test browser once |
| `npm run test:e2e` | Exercise the library, all coding levels, mobile layout, benchmark and replay after building |

The project uses Next.js, React, TypeScript, Tailwind CSS, PixiJS, SQLite and Playwright. Fonts, game art and icons are bundled locally.

## Help build the next level

A useful first contribution is a puzzle with a clear goal, an instructive mistake and a tested solution. [Follow the level guide](CONTRIBUTING.md) or [suggest a game](https://github.com/shhrey07/cyber-arcade/issues/new/choose). If you enjoyed playing, a GitHub star helps other learners discover the project.

## Credits and license

The browser game collections at [CanIPhish](https://caniphish.com/free-cyber-security-games) and [Harvard Information Security](https://privsec.harvard.edu/games-learning) inspired the focus on short, accessible missions. The new artwork uses original generated pixel art and a custom robot sprite. See [art notes](docs/artwork.md).

[MIT license](LICENSE)
