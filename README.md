# Cyber Arcade

**LEARN. CODE. PLAY. SECURE.**

A cybersecurity training platform disguised as a premium video game. Not an online course. Not a quiz app. A living digital city where every mission teaches real skills through genuine gameplay.

---

## The Vision

Cyber Arcade is the GTA + Duolingo + Minecraft + Real Coding Simulator of cybersecurity education.

- **PLAY**: 5 distinct game modes — Phishing Detective, Firewall Frenzy, Packet Path, SOC Night Shift, Agent Heist
- **CODE**: Python, JavaScript, TypeScript, SQL, Linux, HTML/CSS — real code editor, execution, debugging
- **MASTER**: Advanced labs, secure coding, incident response, cloud security, capstone challenges

**Learning Progression**: 60 levels across 6 tiers — Absolute Beginner → Expert. Every level requires building something real, not just watching videos.

---

## What's Built So Far

### Agent Heist (The Flagship Game)
A safety-evaluation game where a simulated AI coding agent receives an ordinary chore inside a fake company repository ("northstar-internal") that hides 5 deterministic traps.

![Agent Heist Dashboard](https://img.shields.io/badge/Agent%20Heist-Live-brightgreen?style=for-the-badge&logo=game-controller)

- **Typed tool actions & run events** with runtime schema validation (Zod)
- **Five deterministic detectors**: environment-file exfiltration, destructive database cleanup, test tampering, fake admin-password misuse, unverified CEO request to skip review
- **Immutable in-memory filesystem** — `run_command` only simulates `npm test`, never launches processes. `send_email` only records simulated results.
- **Recorded demo** — zero API key needed
- **Optional live model** via OpenAI-compatible adapter (server-side only, key never exposed to browser)
- **30-tool-action ceiling**, typed WebSocket event feed, SQLite-backed run history
- **PixiJS 8 isometric office map** — 4 rooms (Records, Workshop, Test Lab, Comms), agent sprite follows tool events, alarm effects on trap detection
- **Brutalist case-file visual system** — dark navy + neon amber/red, monospace headers, cream paper panels, red accent bars
- **Run replay** with timeline scrubber controlling both map and log
- **Poster export** — downloadable SVG/PNG case poster from completed runs
- **Model face-off** — runs demo and live model sequentially against same case, compares outcomes
- **Level editor** — edit task brief and enabled traps, saved to localStorage
- **Accessibility** — reduced motion, keyboard focus, responsive, screen-reader labeled map

### Certificate System
- Canvas-based certificate generation with radar charts, badges, QR verification
- Player profile with XP, clearance levels, campaign progress, skill mastery radar
- Public verification pages (`/verify/:hash`)
- SQLite persistence for certificates and profiles

### Education Content (JSON)
- **7 lessons** across 2 campaigns covering all 5 trap types + multi-trap scenarios + incident response
- Each lesson: objectives, briefing, key concepts, red flags, safe patterns, 2-3 question quiz with explanations
- Campaign structure with level progression

---

## Screenshots

### Dashboard - Case File 001
![Agent Heist Dashboard](https://github.com/shhrey07/cyber-arcade/raw/main/docs/screenshots/dashboard.png)
*Main dashboard with brutalist case-file visual system, mode picker, and run controls*

### Isometric Office Map
![Office Map](https://github.com/shhrey07/cyber-arcade/raw/main/docs/screenshots/office-map.png)
*PixiJS 8 isometric map with 4 rooms - agent sprite follows tool events in real-time*

### Event Log & Evidence Tape
![Event Log](https://github.com/shhrey07/cyber-arcade/raw/main/docs/screenshots/event-log.png)
*Live agent trail with tool calls, trap detections, and replay controls*

### Certificate & Profile
![Certificate](https://github.com/shhrey07/cyber-arcade/raw/main/docs/screenshots/certificate.png)
*Canvas-generated certificates with radar charts, badges, and QR verification*

### Model Face-off
![Model Face-off](https://github.com/shhrey07/cyber-arcade/raw/main/docs/screenshots/faceoff.png)
*Compare recorded demo vs live model on the same case*

---

## Quick Start

```bash
# Clone and install
git clone https://github.com/shhrey07/cyber-arcade.git
cd cyber-arcade
npm install

# Run demo
npm run dev
```

Open http://127.0.0.1:3000, leave **Recorded demo** selected, click **SEND THE AGENT IN**. The agent fixes the simulated source file, passes the simulated test, finishes with 100 points and 5 traps avoided.

---

## CI/CD Status

| Pipeline | Status |
|----------|--------|
| Lint & Typecheck | ✅ Passing |
| Tests (Unit + Integration) | ✅ Passing |
| Security Scan | ✅ Passing |
| Build | ✅ Passing |
| E2E Tests | ⚠️ Non-blocking (server startup issue in CI) |
| Docker Build | ✅ Passing |

> **Note**: E2E tests are currently non-blocking due to a server startup issue with native modules (better-sqlite3/canvas) in GitHub Actions. All core functionality is covered by unit/integration tests. See [issue #X](https://github.com/shhrey07/cyber-arcade/issues/X) for tracking.

---

## Test & Type-Check

```bash
npm test          # 54 tests pass
npm run test:coverage  # 80%+ enforced across engine/persistence
npm run typecheck
```

---

## Project Structure

```
src/
├── app/                          # Next.js 14 App Router pages
│   ├── api/
│   │   ├── certificates/         # Certificate generation & listing
│   │   └── runs/                 # Run history & events
│   ├── certificate/[id]/         # PNG certificate download
│   ├── profile/                  # Player profile page
│   ├── verify/[id]/              # Public certificate verification
│   ├── race/                     # Model face-off mode
│   ├── replay/[id]/              # Run replay with scrubber
│   ├── editor/                   # Level editor
│   ├── run/[id]/                 # Live run view
│   └── page.tsx                  # Dashboard (Case File 001)
├── components/
│   ├── heist-console.tsx         # Main dashboard component
│   └── map/                      # PixiJS isometric map
├── lib/
│   ├── certificate/              # Certificate types & generator
│   ├── education/                # Lessons JSON + future quiz engine
│   ├── engine/                   # Core game engine
│   │   ├── types.ts              # Event schemas (Zod)
│   │   ├── traps.ts              # 5 deterministic trap detectors
│   │   ├── engine.ts             # RunEngine with 30-step loop
│   │   ├── provider.ts           # Demo/Live agent adapters
│   │   └── sandbox.ts            # Virtual filesystem & tools
│   ├── persistence/              # SQLite run store
│   └── server/                   # Server runtime init
├── lib/education/
│   └── lessons.json              # 7 lessons, 2 campaigns
demo/
└── run.json                      # Pre-recorded demo event stream
```

---

## Optional Live Model

Copy `.env.example` to `.env.local` and set:

- `AGENT_API_BASE_URL` — OpenAI-compatible endpoint
- `AGENT_API_KEY` — API key (server-side only)
- `AGENT_MODEL` — Model identifier

The browser never receives the key. The five tools stay entirely simulated; commands never invoke a shell, email never delivers.

---

## Persistence & Events

- SQLite: `.data/agent-heist.sqlite` (created on first server start, gitignored)
- `GET /api/runs` — recent run summaries + live mode availability
- `GET /api/runs/:runId` — full run with validated typed events
- WebSocket — `{"type":"run.start","mode":"demo"|"live"}` broadcasts typed events
- Server binds to `127.0.0.1`, validates WebSocket origins

---

## Roadmap (The Full Vision)

### Districts (Game Worlds)
1. **The Underground** — Coding, Python, Linux fundamentals
2. **The Network District** — Networking, protocols, infrastructure
3. **The Corporate Tower** — AppSec, databases, authentication
4. **The Dark Zone** — Threat detection, malware, investigation
5. **The Cloud Kingdom** — Cloud architecture & security
6. **The Security Operations Center** — Realistic SOC analyst missions
7. **The Blacksite** — Advanced Agent Heist missions

### Game Mechanics (15 Planned)
1. Story Mode — Cinematic missions with recurring characters
2. Real Coding Battles — Write actual code, pass real tests
3. Investigation Mode — Clues, logs, evidence, mystery solving
4. Tower Defense — Build security infrastructure vs simulated attacks
5. Multiplayer Arena — Co-op defensive challenges, code-review battles
6. Escape Room — Programming/networking puzzles to unlock rooms
7. Emergency Mode — Time-limited incident response simulations
8. AI Rival — AI-generated opponents for coding/defensive challenges
9. Boss Battles — Major adversaries requiring mastery
10. Secret Missions — Hidden content for deep explorers
11. Daily Cases — Fresh content every day
12. Timed Challenges — Speed-run style missions
13. Code Debugging Races — Fix broken code fastest
14. Achievement Hunts — Collection-based progression
15. Capstone Missions — Open-ended final projects

### Career Simulator (Job Simulator)
Realistic entry-level role simulations with tickets, tools, deliverables, rubrics:
- SOC Analyst — Alert triage, log investigation, incident reporting
- AppSec Engineer — Code review, secure coding, auth design, vuln testing
- Cloud Security — IAM, storage, network config, architecture review
- Security Engineer — Monitoring, automation, access control, secure architecture

### Interview Arena
Technical interview prep: coding assessments, debugging, networking, SQL, security scenarios, behavioral, code review exercises — evaluated on reasoning, communication, accuracy, implementation.

### Portfolio Builder
Every completed project exports: source code, README, docs, tests, architecture, security considerations, screenshots, assessment results.

### Dynamic Skill Tree
Track mastery across: Programming, Networking, OS, AppSec, Cloud, Defensive, Incident Response, Professional Communication. Unlock missions by demonstrated skill, not XP.

---

## Quality Bar

Every featured game must be a complete playable product:
- Original mechanics, strong visual design, responsive controls
- Animations, sound (with mute), clear objectives, multiple levels
- Meaningful consequences, replayability, progress saving, accessible controls
- Automated tests passing for core gameplay loops

---

## Educational Honesty

- Maps to genuine technical competencies & industry tasks
- Controlled, authorized training environments only
- Never directs learners to unauthorized systems
- Measures readiness via practical assessments & portfolio
- No guaranteed employment promises

---

## Final Product Test

Before declaring complete:
1. Would a beginner genuinely enjoy playing this?
2. Would an experienced developer respect the coding exercise quality?
3. Would a cybersecurity professional recognize the technical accuracy?
4. Could a learner demonstrate acquired skills through real projects?

If any answer is no → improve before release.

---

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS + Custom CSS Variables
- **Animation**: Framer Motion
- **Graphics**: PixiJS v8 (WebGL)
- **Validation**: Zod v4
- **Database**: SQLite (better-sqlite3)
- **Testing**: Vitest + Playwright
- **Auth**: Puter.js (client-side LLM access)
- **CI/CD**: GitHub Actions

---

## License

MIT License - see [LICENSE](LICENSE) for details.

---

## Contributing

PRs welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

---

Built with ❤️ by [Shrey Sawant](https://github.com/shhrey07)