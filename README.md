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

### 🎮 Current Games (4 Playable)

#### 🏢 Security Sweep
After-hours office patrol across 5 floors. Identify and fix security issues before the night shift ends.

**Features:**
- 5 floors with randomized security issues
- 15 different issue types (unlocked doors, logged-in computers, sensitive documents)
- 8-minute time challenge
- Real-time scoring system
- Progressive difficulty

#### 🎣 Phish Hunter
Review 15 emails and identify phishing attempts. Learn to spot fake domains, urgent language, and suspicious requests.

**Features:**
- 15 authentic-looking emails (mix of safe and phishing)
- Realistic email headers and metadata
- Immediate feedback on each decision
- Accuracy scoring with detailed explanations
- Common phishing patterns reference guide

#### 🔐 Password Fortress
Build strong passwords and defend against 8 waves of attacks. Learn real password security principles.

**Features:**
- 12 password strength rules to master
- 8 attack types (dictionary, brute force, credential stuffing, etc.)
- Visual strength indicators and rule explanations
- Real-time password analysis
- Attack wave progression system

#### 🕵️ Code Detective (NEW!)
Hunt security vulnerabilities hiding in code snippets. SQL injection, XSS, and 7 more vulnerability types.

**Features:**
- **3 difficulty levels** (Easy, Medium, Hard)
- **9 code snippets** with real vulnerabilities
- Covers SQL Injection, XSS, CSRF, Insecure Deserialization, Path Traversal, Hardcoded Credentials, Weak Random Tokens, Mass Assignment, Weak Authorization
- **Hint system** with 20-point penalty
- **5-minute time challenge**
- Real-time feedback with explanations and secure coding fixes
- Dark purple/cyan theme for code review focus

### 🎯 Core Platform Features

**☁️ Puter.js Integration**
- Cloud authentication (sign in with Puter.js)
- Cross-device progress sync
- Global leaderboard storage
- Persistent user profiles

**🎨 Premium Visual Design**
- CanIPhish-inspired purple/pink gradient theme
- Smooth Framer Motion animations throughout
- Responsive design for all screen sizes
- Playful emoji-based iconography
- Clean, modern UI with glass-morphism effects

**🏆 Leaderboard System**
- Top 50 global rankings per game
- Real-time score updates
- Player rank highlighting
- Time and accuracy tracking
- Date-stamped achievements

**⚡ Performance & Quality**
- 64 passing unit tests across 6 test suites
- TypeScript strict mode for type safety
- Optimized Next.js 15 with Turbopack
- Server-side rendering for fast initial loads
- Comprehensive CI/CD pipeline

### 🚧 Coming Soon

The following features are planned for the next releases:

- 🕵️ **Code Detective** — SQL injection detective game
- 🛡️ **Network Defender** — Firewall rule configuration challenges
- 📜 **Certificate System** — PDF certificates with skill mastery visualization
- 📊 **Progress Tracking** — Cross-game progress dashboard
- 🎚️ **Difficulty Levels** — Easy, Medium, Hard modes for each game
- 🎓 **Agent Heist** — Advanced AI agent safety evaluation (already built, needs integration)

---

## 📸 Screenshots

<div align="center">

### 🏠 Homepage - Arcade Hub
<img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/homepage.png" width="800" alt="Cyber Arcade Homepage">

*Colorful, CanIPhish-inspired arcade hub with purple/pink gradients*

---

### 🎮 Games Grid
<img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/games-grid.png" width="800" alt="Games Grid">

*Four original security games with smooth animations*

---

### 🏢 Security Sweep
<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/security-sweep-intro.png" width="400" alt="Security Sweep Intro"></td>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/security-sweep-game.png" width="400" alt="Security Sweep Gameplay"></td>
  </tr>
  <tr>
    <td align="center"><em>Game introduction screen</em></td>
    <td align="center"><em>Patrol 5 floors and secure the office</em></td>
  </tr>
</table>

---

### 🎣 Phish Hunter
<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/phish-hunter-intro.png" width="400" alt="Phish Hunter Intro"></td>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/phish-hunter-game.png" width="400" alt="Phish Hunter Game"></td>
  </tr>
  <tr>
    <td align="center"><em>Ready to check your inbox</em></td>
    <td align="center"><em>Analyze 15 emails for phishing attempts</em></td>
  </tr>
</table>

---

### 🔐 Password Fortress
<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/password-fortress-intro.png" width="400" alt="Password Fortress Intro"></td>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/password-fortress-game.png" width="400" alt="Password Building"></td>
  </tr>
  <tr>
    <td align="center"><em>Learn password security rules</em></td>
    <td align="center"><em>Build strong passwords and defend against attacks</em></td>
  </tr>
</table>

---

### 🕵️ Code Detective (NEW!)
<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/code-detective-intro.png" width="400" alt="Code Detective Intro"></td>
    <td><img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/code-detective-game.png" width="400" alt="Code Detective Game"></td>
  </tr>
  <tr>
    <td align="center"><em>Choose difficulty and start investigation</em></td>
    <td align="center"><em>Hunt vulnerabilities in real code snippets</em></td>
  </tr>
</table>

---

### 🏆 Global Leaderboard
<img src="https://raw.githubusercontent.com/shhrey07/cyber-arcade/master/docs/screenshots/leaderboard.png" width="800" alt="Leaderboard">

*Top 50 players worldwide with Puter.js cloud sync*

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

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Play Your First Game

1. **Homepage** displays all available games
2. Click any game card (Security Sweep, Phish Hunter, or Password Fortress)
3. Read the game introduction and rules
4. Click **Start** to begin playing
5. Complete the challenge and see your score
6. Sign in with Puter.js to save your scores to the global leaderboard

### Sign In (Optional)

- Click **Sign In** in the header
- Authenticate with Puter.js (free, no credit card)
- Your progress and scores automatically sync across devices
- Compete on the global leaderboard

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

## 📡 Cloud Features

### Puter.js Integration
Cyber Arcade uses [Puter.js](https://puter.com/) for cloud authentication and data storage:

**Authentication**
- Sign in with your Puter account (free)
- No passwords to remember
- Cross-device access

**Leaderboard Storage**
- Top 50 scores per game stored in Puter.js KV store
- Real-time updates across all players
- Persistent rankings with timestamps

**How It Works**
```javascript
// Sign in
await puter.auth.signIn();

// Save score to leaderboard
const leaderboard = await puter.kv.get('security-sweep-leaderboard') || [];
leaderboard.push({ username, score, time, timestamp });
leaderboard.sort((a, b) => b.score - a.score);
await puter.kv.set('security-sweep-leaderboard', leaderboard.slice(0, 50));
```

**Privacy**
- Only your username and scores are stored
- No personal data collected
- Leaderboards are public by design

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

- **Framework**: Next.js 15 (App Router with Turbopack)
- **Language**: TypeScript 5.7 (strict mode)
- **Styling**: Tailwind CSS 4
- **Animation**: Framer Motion
- **Cloud**: Puter.js (auth & KV storage)
- **Testing**: Vitest (unit) + Playwright (E2E)
- **Validation**: Zod (runtime schema validation)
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