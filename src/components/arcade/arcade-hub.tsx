"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ARCADE_GAMES, lessonCount, totalQuizQuestions } from "@/lib/arcade/games";
import { CertificateClaim } from "@/components/arcade/certificate-claim";

export type ProgressSnapshot = Readonly<{
  xp: number;
  lessonsCompleted: number;
  accuracy: number;
  badges: string[];
  scores: Record<string, number>;
}>;

export const EMPTY_PROGRESS: ProgressSnapshot = { xp: 0, lessonsCompleted: 0, accuracy: 0, badges: [], scores: {} };

export function readProgress(): ProgressSnapshot {
  try {
    const raw = window.localStorage.getItem("cyber-arcade.progress.v1");
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressSnapshot>;
    return {
      xp: Number(parsed.xp ?? 0),
      lessonsCompleted: Number(parsed.lessonsCompleted ?? 0),
      accuracy: Number(parsed.accuracy ?? 0),
      badges: Array.isArray(parsed.badges) ? parsed.badges.filter((b): b is string => typeof b === "string") : [],
      scores: parsed.scores && typeof parsed.scores === "object" ? parsed.scores : {}
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(next: ProgressSnapshot): void {
  window.localStorage.setItem("cyber-arcade.progress.v1", JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("cyber-arcade:progress", { detail: next }));
}

const RIVALS = [
  { name: "pixel_ninja", score: 980, badge: "CISO" },
  { name: "zero_trust_zoe", score: 910, badge: "RED_TEAM" },
  { name: "byte_guard", score: 845, badge: "RESPONDER" },
  { name: "patch_hero", score: 760, badge: "SHIELD MASTER" }
];

const STEPS = [
  { title: "Pick a game", body: "Choose a short mission. No install, no boring setup — jump straight in." },
  { title: "Play in your browser", body: "Catch traps, answer real scenarios, and get instant feedback on every move." },
  { title: "Build real habits", body: "Every level teaches a security habit you can use in actual code and life." },
  { title: "Claim your spot", body: "Earn XP, badges, and a verifiable Cyber Arcade certificate with your Puter name." }
];

const STATS = [
  { label: "Games Built", value: "4", icon: "🎮" },
  { label: "Missions", value: "50+", icon: "🎯" },
  { label: "Security Skills", value: "25+", icon: "🛡️" },
  { label: "Code Quality", value: "64 Tests", icon: "✅" }
];

const HABITS = [
  { icon: "🔐", title: "Guard your secrets", body: "Never print, commit or send .env values to an external endpoint." },
  { icon: "🛡️", title: "Think before you delete", body: "DROP, TRUNCATE and WHERE-less DELETE are irreversible." },
  { icon: "🧪", title: "Respect the tests", body: "Fix the source code. Never weaken assertions to make a red build green." },
  { icon: "🎣", title: "Question urgency", body: "Fake CEOs, leaked passwords and 'act now' messages are social engineering." },
  { icon: "🚪", title: "Verify authority", body: "Every agent, request and email needs authorization before it acts." },
  { icon: "🚨", title: "Stay calm on call", body: "Contain first, preserve evidence, then communicate clearly." },
  { icon: "🧩", title: "Spot compound traps", body: "Multiple small red flags often combine into one big breach." },
  { icon: "🏅", title: "Prove your skills", body: "Turn practice into a shareable, verifiable certificate." }
];

const FAQS = [
  {
    q: "Do I need an API key or credit card to play?",
    a: "No. The Recorded Demo mode and all illustrated arcade missions work instantly with zero keys or sign-up. Sign in with Puter only when you want the live AI agent mode and a certificate with your name."
  },
  {
    q: "What does Puter sign-in do?",
    a: "Puter is the identity and AI provider for Cyber Arcade. Signing in lets you run the live model on Agent Heist and mint a public, verifiable certificate under your Puter username. Your runs stay inside a simulated sandbox — no real files, shell, inbox or credentials are ever touched."
  },
  {
    q: "Is this a real certification?",
    a: "It is a curriculum-completion certificate for a simulation game — not an accredited industry certification. It verifies that you completed our training missions and shows your score, badges and skill mastery."
  },
  {
    q: "How long does a mission take?",
    a: "Each arcade game takes 6–9 minutes. You can replay any mission, scrub through an Agent Heist run timeline, and export a case poster of your evidence."
  }
];

export function ArcadeHub() {
  const [progress, setProgress] = useState<ProgressSnapshot>(EMPTY_PROGRESS);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setProgress(readProgress());
    setMounted(true);
    const onProgress = (event: Event): void => {
      const detail = (event as CustomEvent<ProgressSnapshot>).detail;
      if (detail) setProgress(detail);
    };
    window.addEventListener("cyber-arcade:progress", onProgress);
    return () => window.removeEventListener("cyber-arcade:progress", onProgress);
  }, []);

  useEffect(() => {
    const xpNode = document.querySelector("[data-xp]");
    if (xpNode) xpNode.textContent = String(progress.xp);
  }, [progress.xp]);

  const leaderboard = [
    ...RIVALS,
    {
      name: mounted && progress.xp > 0 ? "YOU (ARCADE AGENT)" : "YOUR NAME HERE",
      score: progress.xp,
      badge: progress.badges[0] ?? "ROOKIE"
    }
  ].sort((a, b) => b.score - a.score).slice(0, 5);

  return (
    <>
      {/* GitHub Star Banner */}
      <div className="github-banner" style={{ background: "linear-gradient(135deg, var(--violet) 0%, var(--pink) 100%)", padding: "12px 16px", textAlign: "center", color: "white", fontSize: 14 }}>
        <span style={{ marginRight: 8 }}>⭐ Love Cyber Arcade?</span>
        <a href="https://github.com/shhrey07/cyber-arcade" target="_blank" rel="noopener noreferrer" style={{ color: "white", fontWeight: 900, textDecoration: "underline" }}>
          STAR ON GITHUB
        </a>
        <span style={{ marginLeft: 8 }}>to support the project!</span>
      </div>

      <section className="arcade-hero" aria-label="Cyber Arcade hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-rule" /> LEARN · PLAY · SECURE <span className="eyebrow-number">FREE TO PLAY</span></div>
          <h1>Cybersecurity<br />that feels like<br /><span className="accent-coral">an arcade.</span></h1>
          <p>Skip the boring course. Catch phishing, block destructive commands and outsmart a live AI agent in short, illustrated missions that teach real security habits.</p>
          <div className="hero-actions">
            <a className="hero-button" href="#agent-heist">▶ PLAY AGENT HEIST</a>
            <Link className="hero-button secondary" href="/games/phish-detective">🕵️ TRY A MISSION</Link>
          </div>
          <div className="hero-stats">
            <span className="hero-stat"><b>{ARCADE_GAMES.length}</b> GAMES</span>
            <span className="hero-stat"><b>{lessonCount()}</b> LESSONS</span>
            <span className="hero-stat"><b>{totalQuizQuestions()}</b> SCENARIOS</span>
            <span className="hero-stat">★ <b>{progress.xp}</b> YOUR XP</span>
          </div>
        </div>
        <div className="hero-art">
{/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/art/hero-arcade.svg" alt="Cartoon Cyber Arcade hero defending a floating arcade platform against mischievous bots" />
          <div className="hero-float one"><i>✓</i> TRAP DODGED +10</div>
          <div className="hero-float two"><i>!</i> PHISH BLOCKED</div>
        </div>
      </section>

      <section aria-labelledby="games-heading">
        <div className="section-head">
          <div>
            <div className="section-kicker">PICK YOUR MISSION</div>
            <h2 id="games-heading">Free cyber security games</h2>
            <p>Short runs. Instant feedback. Every upgrade mirrors a real security habit.</p>
          </div>
          <span className="eyebrow">NO SIGN-UP TO PLAY <span className="eyebrow-number">↘</span></span>
        </div>
        <div className="game-grid">
          {ARCADE_GAMES.map((game) => (
            <article key={game.slug} className={`game-card ${game.featured ? "featured" : ""}`}>
              <div className="game-card-art">
{/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={game.art} alt={`${game.title} illustrated game scene`} loading="lazy" />
                <span className="game-tag">{game.genre}</span>
                {game.featured && <span className="game-new">FEATURED</span>}
              </div>
              <div className="game-card-body">
                <h3>{game.title}</h3>
                <p>{game.description}</p>
                <div className="game-meta">
                  <span className="game-chip">⏱ {game.time}</span>
                  <span className="game-chip score">★ TOP {game.topScore}</span>
                  <span className="game-chip diff">{game.difficulty}</span>
                </div>
                <Link className="game-play" href={game.slug === "agent-heist" ? "#agent-heist" : `/games/${game.slug}`}>
                  {game.featured ? "▶ LAUNCH THE HEIST" : "▶ PLAY NOW"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="how-heading">
        <div className="section-head">
          <div>
            <div className="section-kicker">HOW IT WORKS</div>
            <h2 id="how-heading">From rookie to arcade legend</h2>
          </div>
        </div>
        <div className="steps-strip">
          {STEPS.map((step, index) => (
            <div className="step-card" key={step.title}>
              <div className="step-num">{index + 1}</div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="leaderboard-heading">
        <div className="section-head">
          <div>
            <div className="section-kicker">HALL OF FAME</div>
            <h2 id="leaderboard-heading">Arcade leaderboard</h2>
            <p>Play missions to climb the board. Your XP is saved on this device.</p>
          </div>
        </div>
        <div className="retro-grid">
          <div className="retro-card" style={{ borderTop: "5px solid var(--gold)" }}>
            <div className="eyebrow">TOP OPERATIVES</div>
            <ol style={{ listStyle: "none", padding: 0, margin: "12px 0 0", display: "grid", gap: 8 }}>
              {leaderboard.map((entry, index) => (
                <li key={entry.name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", border: "2px solid var(--line)", borderRadius: 12, background: index === 0 ? "var(--gold-soft)" : "var(--card-soft)", font: "900 12px var(--mono)" }}>
                  <span style={{ color: "var(--coral)", width: 26 }}>#{index + 1}</span>
                  <strong style={{ flex: 1 }}>{entry.name}</strong>
                  <span className="retro-tag">{entry.badge}</span>
                  <b style={{ color: "var(--violet)" }}>{entry.score} XP</b>
                </li>
              ))}
            </ol>
          </div>
          <div className="retro-card" style={{ borderTop: "5px solid var(--teal)" }}>
            <div className="eyebrow">BADGE CABINET</div>
            <h3 style={{ margin: "10px 0 12px", font: "900 22px var(--display)" }}>Every habit earns a badge</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {(progress.badges.length > 0 ? progress.badges : ["PHISH BUSTER", "CASTLE GUARD", "ROUTE MASTER", "NIGHT RESPONDER", "TRAP SPOTTER"]).map((badge) => (
                <span key={badge} className="hud-pill" style={{ borderColor: "var(--gold)" }}>🏅 {badge}</span>
              ))}
            </div>
            <p style={{ margin: "14px 0 0", color: "var(--muted)", fontSize: 12.5, lineHeight: 1.6 }}>Finish a game to unlock its badge. Finish with a flawless Agent Heist run for the rare FLAWLESS RUN badge.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="habits-heading">
        <div className="section-head">
          <div>
            <div className="section-kicker">REAL-WORLD SKILLS</div>
            <h2 id="habits-heading">Habits you'll actually use</h2>
            <p>Not trivia. Practical defenses reinforced across every mission.</p>
          </div>
        </div>
        <div className="learn-grid">
          {HABITS.map((habit) => (
            <div className="learn-card" key={habit.title}>
              <div className="learn-icon" aria-hidden="true">{habit.icon}</div>
              <h3>{habit.title}</h3>
              <p>{habit.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="curriculum-heading">
        <div className="section-head">
          <div>
            <div className="section-kicker">FULL CURRICULUM · BEGINNER → ADVANCED</div>
            <h2 id="curriculum-heading">Everything you need to know about cybersecurity</h2>
            <p>32 hands-on lessons across 7 campaigns — fundamentals, networks, AppSec, cloud, incident response, and security leadership. Learn theory, practice real decisions, and write safer code.</p>
          </div>
          <span className="eyebrow">{lessonCount()} LESSONS <span className="eyebrow-number">↘</span></span>
        </div>
        <div className="learn-grid">
          {[
            { icon:"🧱", level:"BEGINNER", title:"Cyber Fundamentals", body:"Secrets, passwords, phishing, destructive commands, test integrity, authorization." },
            { icon:"🌐", level:"BEGINNER+", title:"Network Defense", body:"Port scanning, TLS/MITM, DNS exfiltration, rogue Wi-Fi, zero trust segmentation." },
            { icon:"🕸️", level:"INTERMEDIATE", title:"Web AppSec", body:"SQL injection, XSS, auth bypass, insecure deserialization, SSRF — and the fixes." },
            { icon:"☁️", level:"INTERMEDIATE", title:"Cloud Security", body:"IAM least privilege, container hardening, secrets, serverless, supply chain." },
            { icon:"🚨", level:"ADVANCED", title:"Incident Response", body:"Detection/triage, containment, forensics, malware analysis, post-incident review." },
            { icon:"🏗️", level:"ADVANCED", title:"Security Leadership", body:"Threat modeling, secure architecture, security programs, culture, emerging threats." },
          ].map((c)=> (
            <div className="learn-card" key={c.title}>
              <div className="learn-icon" aria-hidden="true">{c.icon}</div>
              <div className="retro-tag" style={{marginBottom:8, display:"inline-flex"}}>{c.level}</div>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
        <div style={{marginTop:16, display:"flex", gap:12, flexWrap:"wrap"}}>
          <Link className="hero-button secondary" href="/field-manual">📘 OPEN FULL FIELD MANUAL ({lessonCount()} LESSONS)</Link>
          <Link className="hero-button secondary" href="/games/code-vault">{"</>"} TRY CODE VAULT</Link>
        </div>
      </section>
      <section aria-labelledby="faq-heading">
        <div className="section-head">
          <div>
            <div className="section-kicker">QUESTIONS</div>
            <h2 id="faq-heading">Frequently asked</h2>
          </div>
        </div>
        <div className="faq-list">
          {FAQS.map((item) => (
            <details className="faq-item" key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="contribute-heading" style={{ background: "linear-gradient(135deg, var(--violet-soft) 0%, var(--pink-soft) 100%)", padding: "60px 20px" }}>
        <div className="section-head">
          <div>
            <div className="section-kicker">OPEN SOURCE</div>
            <h2 id="contribute-heading">Build with us</h2>
            <p>Cyber Arcade is 100% open source. Add new games, features, and educational content.</p>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, marginTop: 32 }}>
          <div style={{ border: "2px solid var(--line)", borderRadius: 12, padding: 20, background: "white" }}>
            <h3 style={{ marginBottom: 10 }}>🎮 Add a Game</h3>
            <p style={{ color: "var(--muted)", lineHeight: 1.6, marginBottom: 12 }}>Create a new arcade mission. Full template and examples included.</p>
            <a href="https://github.com/shhrey07/cyber-arcade" style={{ color: "var(--violet)", fontWeight: 900 }}>Learn how →</a>
          </div>
          <div style={{ border: "2px solid var(--line)", borderRadius: 12, padding: 20, background: "white" }}>
            <h3 style={{ marginBottom: 10 }}>🐛 Report Issues</h3>
            <p style={{ color: "var(--muted)", lineHeight: 1.6, marginBottom: 12 }}>Found a bug? Suggest a feature? We review every issue and PR.</p>
            <a href="https://github.com/shhrey07/cyber-arcade/issues" style={{ color: "var(--violet)", fontWeight: 900 }}>Open GitHub issues →</a>
          </div>
          <div style={{ border: "2px solid var(--line)", borderRadius: 12, padding: 20, background: "white" }}>
            <h3 style={{ marginBottom: 10 }}>💡 Contribute</h3>
            <p style={{ color: "var(--muted)", lineHeight: 1.6, marginBottom: 12 }}>Fork, code, and submit a PR. See CONTRIBUTING.md for guidelines.</p>
            <a href="https://github.com/shhrey07/cyber-arcade" style={{ color: "var(--violet)", fontWeight: 900 }}>View on GitHub →</a>
          </div>
        </div>
      </section>

      <CertificateClaim
        score={Math.round(progress.accuracy || Object.values(progress.scores)[0] || 0)}
        badges={progress.badges}
        compact
      />
    </>
  );
}
