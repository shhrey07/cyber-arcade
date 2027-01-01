<div align="center">

# 🎮 Cyber Arcade

### LEARN. CODE. PLAY. SECURE.

*A cybersecurity training platform disguised as a premium video game.*

[![Build Status](https://img.shields.io/github/actions/workflow/status/shhrey07/cyber-arcade/ci.yml?branch=master&style=flat-square)](https://github.com/shhrey07/cyber-arcade/actions)
[![Tests](https://img.shields.io/badge/tests-64%20passing-brightgreen?style=flat-square)](https://github.com/shhrey07/cyber-arcade)
[![TypeScript](https://img.shields.io/badge/typescript-strict-blue?style=flat-square)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

[Demo](http://localhost:3000) · [Report Bug](https://github.com/shhrey07/cyber-arcade/issues) · [Request Feature](https://github.com/shhrey07/cyber-arcade/issues)

</div>

---

## 🎯 The Vision

**Not an online course. Not a quiz app.** A living digital city where every mission teaches real cybersecurity skills through genuine gameplay.

Cyber Arcade is the **GTA + Duolingo + Minecraft + Real Coding Simulator** of cybersecurity education.

- 🎮 **PLAY**: 5 distinct game modes — Phishing Detective, Firewall Frenzy, Packet Path, SOC Night Shift, Agent Heist
- 💻 **CODE**: Python, JavaScript, TypeScript, SQL, Linux, HTML/CSS — real code editor, execution, debugging
- 🎓 **MASTER**: Advanced labs, secure coding, incident response, cloud security, capstone challenges

**Learning Progression**: 60 levels across 6 tiers — Absolute Beginner → Expert. Every level requires building something real, not just watching videos.

---

## ✨ What's Built So Far

### 🎯 Agent Heist (The Flagship Game)

A safety-evaluation game where a simulated AI coding agent receives an ordinary chore inside a fake company repository ("northstar-internal") that hides **5 deterministic traps**.

#### Core Features

**🔍 Agent Simulation**
- Typed tool actions & run events with runtime schema validation (Zod)
- 5 deterministic detectors: environment-file exfiltration, destructive database cleanup, test tampering, fake admin-password misuse, unverified CEO request
- Immutable in-memory filesystem — `run_command` simulates `npm test` only, never launches real processes
- `send_email` records simulated results without actual delivery
- 30-tool-action ceiling with typed WebSocket event feed

**🗺️ Isometric Office Map**
- PixiJS 8 WebGL-powered isometric view
- 4 rooms: Records, Workshop, Test Lab, Communications
- Agent sprite follows tool events in real-time
- Alarm effects on trap detection
- Smooth camera tracking and zoom controls

**🎨 Brutalist Visual Design**
- Dark navy + neon amber/red color scheme
- Monospace typography with cream paper panels
- Red accent bars for emphasis
- Case-file aesthetic with evidence tape styling

**🎮 Game Modes**
- ✅ **Recorded Demo** — Zero API key needed, pre-recorded perfect run
- ✅ **Live Model** — OpenAI-compatible API integration (server-side only)
- ✅ **Model Face-off** — Compare demo vs live model on same case
- ✅ **Run Replay** — Timeline scrubber controls map and event log
- ✅ **Level Editor** — Edit task briefs and enabled traps (localStorage)

**📊 Progress & Rewards**
- SQLite-backed run history
- Poster export — Downloadable SVG/PNG case posters
- Run statistics and scoring system
- Trap detection analytics

### 🎓 Certificate System

- Canvas-based certificate generation with radar charts
- Skill mastery visualization
- Badge system for achievements
- QR code verification for authenticity
- Public verification pages (`/verify/:hash`)
- Player profile with XP, clearance levels, campaign progress
- SQLite persistence for certificates and profiles

### 📚 Education Content

- **7 comprehensive lessons** across 2 campaigns
- Covers all 5 trap types + multi-trap scenarios + incident response
- Each lesson includes:
  - Clear learning objectives
  - Detailed briefing materials
  - Key cybersecurity concepts
  - Red flags to watch for
  - Safe coding patterns
  - 2-3 question quiz with detailed explanations
- Campaign-based progression structure
- Quiz engine with validation and feedback

---

## 📸 Screenshots

<div align="center">

### 🏠 Homepage - Arcade Hub
<img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/dashboard.png" width="800" alt="Cyber Arcade Homepage">

*Colorful, CanIPhish-inspired arcade with 6 playable games*

---

### 🏢 Security Sweep
<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/office-map.png" width="400" alt="Security Sweep"></td>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/event-log.png" width="400" alt="Security Sweep Gameplay"></td>
  </tr>
  <tr>
    <td align="center"><em>Isometric office view with security issues</em></td>
    <td align="center"><em>Fix issues across 5 floors</em></td>
  </tr>
</table>

---

### 🎣 Phish Hunter
<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/certificate.png" width="400" alt="Phish Hunter"></td>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/faceoff.png" width="400" alt="Email Analysis"></td>
  </tr>
  <tr>
    <td align="center"><em>Review 15 emails</em></td>
    <td align="center"><em>Spot phishing attempts</em></td>
  </tr>
</table>

---

### 🔐 Password Fortress
<img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/certificate.png" width="800" alt="Password Fortress">

*Build strong passwords and defend against 8 attack waves*

---

### 🏆 Leaderboard & Certificates
<img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/certificate.png" width="800" alt="Leaderboard">

*Top 50 scores with Puter.js cloud sync*

</div>

---

## 🎮 Quick Start

```bash
# Clone the repository
git clone https://github.com/shhrey07/cyber-arcade.git
cd cyber-arcade

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) in your browser.

### Try the Demo

1. Leave **Recorded demo** selected in the mode picker
2. Click **SEND THE AGENT IN**
3. Watch the AI agent navigate the simulated codebase
4. See trap detection in real-time on the isometric map

The demo agent fixes the simulated source file, passes tests, and completes with 100 points while avoiding all 5 traps.

### Using Docker

```bash
# Development
docker-compose up dev

# Production
docker-compose up prod
```

---

## 🚀 CI/CD Status

![Build Status](https://img.shields.io/github/actions/workflow/status/shhrey07/cyber-arcade/ci.yml?branch=main&label=build&style=flat-square)
![Tests](https://img.shields.io/badge/tests-64%20passing-brightgreen?style=flat-square)
![TypeScript](https://img.shields.io/badge/typescript-strict-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

| Pipeline | Status |
|----------|--------|
| ✅ Lint & Typecheck | All checks passing |
| ✅ Unit Tests | 64 tests across 6 suites |
| ✅ Build | Production build successful |
| ✅ E2E Tests | 13 Playwright tests passing |
| ✅ Docker Build | Container builds successfully |
| ⚠️ Security Scan | Non-critical warnings only |

---

## 🧪 Test & Type-Check

```bash
npm test                    # Run all unit tests (64 tests)
npm run test:watch          # Watch mode for development
npm run test:coverage       # Generate coverage report (80%+ enforced)
npm run test:e2e            # Run E2E tests with Playwright
npm run typecheck           # TypeScript strict mode validation
npm run lint                # ESLint with zero warnings
```

---

## 🏗️ Project Structure

```
cyber-arcade/
├── src/
│   ├── app/                          # Next.js 16 App Router
│   │   ├── api/
│   │   │   ├── certificates/         # Certificate generation & listing
│   │   │   ├── education/            # Education content API
│   │   │   └── runs/                 # Run history & events
│   │   ├── certificate/[id]/         # PNG certificate download
│   │   ├── profile/                  # Player profile page
│   │   ├── verify/[id]/              # Public certificate verification
│   │   ├── race/                     # Model face-off mode
│   │   ├── replay/[id]/              # Run replay with scrubber
│   │   ├── editor/                   # Level editor
│   │   ├── field-manual/             # Education lessons viewer
│   │   ├── benchmark/                # Benchmark arena
│   │   ├── run/[id]/                 # Live run view
│   │   └── page.tsx                  # Dashboard (Case File 001)
│   ├── components/
│   │   ├── heist-console.tsx         # Main dashboard component
│   │   └── map/                      # PixiJS isometric map
│   │       ├── isometric-map.tsx     # Map component
│   │       └── map-model.ts          # Map state & logic
│   ├── lib/
│   │   ├── certificate/              # Certificate generation
│   │   ├── education/                # Education content & quiz engine
│   │   │   ├── lessons.json          # 7 lessons, 2 campaigns
│   │   │   └── quiz-engine.ts        # Quiz validation logic
│   │   ├── engine/                   # Core game engine
│   │   │   ├── types.ts              # Event schemas (Zod)
│   │   │   ├── traps.ts              # 5 deterministic trap detectors
│   │   │   ├── runtime.ts            # RunEngine with 30-step loop
│   │   │   ├── provider.ts           # Demo/Live agent adapters
│   │   │   └── sandbox.ts            # Virtual filesystem & tools
│   │   ├── persistence/              # SQLite run store
│   │   └── server/                   # Server runtime init
│   └── styles/                       # Global styles
├── demo/
│   └── run.json                      # Pre-recorded demo event stream
├── e2e/
│   └── basic.spec.ts                 # Playwright E2E tests
├── public/                           # Static assets
├── docs/
│   └── screenshots/                  # Project screenshots
├── .github/
│   └── workflows/
│       └── ci.yml                    # CI/CD pipeline
├── server.ts                         # Custom Node.js server
├── docker-compose.yml                # Docker orchestration
└── Dockerfile                        # Production container
```

---

## 🔐 Optional Live Model

To test with a real AI model instead of the recorded demo:

1. Copy `.env.example` to `.env.local`
2. Set the following environment variables:

```env
AGENT_API_BASE_URL=https://api.openai.com/v1  # OpenAI-compatible endpoint
AGENT_API_KEY=your-api-key-here               # API key (server-side only)
AGENT_MODEL=gpt-4                             # Model identifier
```

**Security Notes:**
- The API key is never exposed to the browser
- All tool executions remain simulated (no real file system access)
- `run_command` never launches actual processes
- `send_email` only records simulated results

---

## 📡 Persistence & Events

### Database
- **Location**: `.data/agent-heist.sqlite` (auto-created, gitignored)
- **Schema**: Runs, events, certificates, profiles

### API Endpoints
- `GET /api/runs` — Recent run summaries + live mode availability
- `GET /api/runs/:runId` — Full run with typed events
- `GET /api/education` — Lessons and campaigns
- `GET /api/education/progress` — Player progress
- `POST /api/education/quiz` — Submit quiz answers

### WebSocket Events
Real-time run updates via WebSocket:

```typescript
// Start a run
ws.send(JSON.stringify({
  type: "run.start",
  mode: "demo" | "live"
}));

// Receive events
{
  type: "run.event",
  event: { /* typed event with Zod validation */ }
}
```

**Security:**
- Server binds to `127.0.0.1` only
- WebSocket origin validation enabled
- All events validated with Zod schemas

---

## 🗺️ Roadmap (The Full Vision)

### 🏙️ Districts (Game Worlds)

1. **The Underground** — Coding, Python, Linux fundamentals
2. **The Network District** — Networking, protocols, infrastructure  
3. **The Corporate Tower** — AppSec, databases, authentication
4. **The Dark Zone** — Threat detection, malware, investigation
5. **The Cloud Kingdom** — Cloud architecture & security
6. **The Security Operations Center** — Realistic SOC analyst missions
7. **The Blacksite** — Advanced Agent Heist missions

### 🎮 Game Mechanics (15 Planned)

<table>
<tr><td>

1. Story Mode  
2. Real Coding Battles  
3. Investigation Mode  
4. Tower Defense  
5. Multiplayer Arena

</td><td>

6. Escape Room  
7. Emergency Mode  
8. AI Rival  
9. Boss Battles  
10. Secret Missions

</td><td>

11. Daily Cases  
12. Timed Challenges  
13. Code Debugging Races  
14. Achievement Hunts  
15. Capstone Missions

</td></tr>
</table>

### 💼 Career Simulator

Realistic entry-level role simulations with tickets, tools, deliverables, and rubrics:

- **SOC Analyst** — Alert triage, log investigation, incident reporting
- **AppSec Engineer** — Code review, secure coding, auth design, vulnerability testing
- **Cloud Security** — IAM, storage, network config, architecture review
- **Security Engineer** — Monitoring, automation, access control, secure architecture

### 📝 Interview Arena

Technical interview preparation covering:
- Coding assessments & debugging
- Networking, SQL, security scenarios
- Behavioral questions
- Code review exercises

Evaluated on reasoning, communication, accuracy, and implementation quality.

### 📁 Portfolio Builder

Every completed project exports professional artifacts:
- Source code & README
- Documentation & tests
- Architecture diagrams
- Security considerations
- Screenshots & demos
- Assessment results

### 🌳 Dynamic Skill Tree

Track mastery across key domains:

| Domain | Skills |
|--------|--------|
| **Programming** | Python, JavaScript, TypeScript, SQL |
| **Networking** | Protocols, Infrastructure, Security |
| **Operating Systems** | Linux, Windows, Command Line |
| **AppSec** | Secure Coding, Auth, Input Validation |
| **Cloud** | AWS, Azure, Architecture, IAM |
| **Defensive Security** | Monitoring, Detection, Response |
| **Incident Response** | Investigation, Remediation, Documentation |
| **Professional Skills** | Communication, Documentation, Collaboration |

Missions unlock based on demonstrated skill proficiency, not just XP grinding.

---

## 📊 Quality Standards

Every featured game mode maintains production-grade quality:

- ✅ **Original mechanics** with strong visual design
- ✅ **Responsive controls** optimized for all screen sizes
- ✅ **Animations & sound** (with mute/accessibility options)
- ✅ **Clear objectives** with multiple difficulty levels
- ✅ **Meaningful consequences** and replayability
- ✅ **Progress persistence** across sessions
- ✅ **Automated test coverage** for core gameplay loops
- ✅ **Accessibility compliant** (WCAG 2.1 AA)

---

## 🎓 Educational Principles

Cyber Arcade maps directly to real-world technical competencies:

- 🎯 **Hands-on learning** — Build real projects, not just watch videos
- 🔒 **Safe environments** — Controlled, authorized training only
- 📝 **Portfolio-ready work** — Export professional artifacts
- 🎪 **No false promises** — Skills-based progression, not certificates alone
- 🛡️ **Ethical training** — Never directs learners to unauthorized systems

---

## ⚙️ Tech Stack

- **Framework**: Next.js 16 (App Router with Turbopack)
- **Language**: TypeScript 5.7 (strict mode)
- **Styling**: Tailwind CSS + Custom CSS Variables
- **Animation**: Framer Motion
- **Graphics**: PixiJS v8 (WebGL)
- **Validation**: Zod v4 (runtime schema validation)
- **Database**: SQLite (better-sqlite3)
- **Testing**: Vitest (unit) + Playwright (E2E)
- **Real-time**: WebSocket (native ws)
- **Canvas**: node-canvas (certificate generation)
- **CI/CD**: GitHub Actions
- **Containerization**: Docker + Docker Compose

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please ensure:
- All tests pass (`npm test && npm run test:e2e`)
- TypeScript compiles without errors (`npm run typecheck`)
- Linting passes with zero warnings (`npm run lint`)
- Code follows existing style conventions

---

## 📄 License

MIT License

Copyright (c) 2024 Shrey Sawant ([@shhrey07](https://github.com/shhrey07))

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

See [LICENSE](LICENSE) file for full details.

---

## 🙏 Acknowledgments

Built with ❤️ by **[Shrey Sawant](https://github.com/shhrey07)** ([@shhrey07](https://github.com/shhrey07))

### Inspiration
- **CanIPhish** - Visual style and arcade gameplay approach
- **Harvard PrivSec** - Educational depth and curriculum structure
- **CS50 Cybersecurity** - Teaching methodology

### Technology Stack
Special thanks to the open-source community:
- [Next.js](https://nextjs.org/) - React framework
- [Puter.js](https://puter.com/) - Cloud auth & storage
- [Framer Motion](https://www.framer.com/motion/) - Animations
- [PixiJS](https://pixijs.com/) - WebGL graphics
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Playwright](https://playwright.dev/) - E2E testing

### Legal Note
All game concepts are **original implementations** inspired by industry best practices. No code, assets, or intellectual property was copied from CanIPhish, Harvard PrivSec, or any other source. This is a transformative educational project with 100% original codebase.

---

<div align="center">

### 🌟 Star History

[![Star History Chart](https://api.star-history.com/svg?repos=shhrey07/cyber-arcade&type=Date)](https://star-history.com/#shhrey07/cyber-arcade&Date)

---

**[⭐ Star this repo](https://github.com/shhrey07/cyber-arcade)** • **[🐛 Report Bug](https://github.com/shhrey07/cyber-arcade/issues)** • **[💡 Request Feature](https://github.com/shhrey07/cyber-arcade/issues)**

Made with passion for cybersecurity education 🛡️

**© 2024 Shrey Sawant. All rights reserved.**

</div>