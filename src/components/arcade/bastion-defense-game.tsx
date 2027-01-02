"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArcadeHeader } from "@/components/puter-auth-provider";
import { CertificateClaim } from "@/components/arcade/certificate-claim";
import { readProgress, saveProgress, type ProgressSnapshot } from "@/components/arcade/arcade-hub";
import type { ArcadeGame } from "@/lib/arcade/games";
import { gameSounds } from "@/lib/audio/game-sounds";

type Enemy = Readonly<{
  id: string;
  name: string;
  icon: string;
  domain: string;
  correct: number;
  options: readonly string[];
  explain: string;
  color: string;
}>;

const WAVES: readonly Enemy[][] = [
  [
    { id: "w1a", name: "Phish Lure", icon: "🎣", domain: "Phishing", correct: 1, options: ["Click to verify", "Open a new tab & check sender", "Reply with password"], explain: "Open a trusted tab/URL independently; never authenticate through a link in a suspicious message.", color: "#FF6B9D" },
    { id: "w1b", name: "Weak Password", icon: "🔑", domain: "Identity", correct: 0, options: ["Use a unique passphrase + manager", "Reuse work password", "Write it on a sticky note"], explain: "Unique passphrases + a password manager + MFA defeat credential stuffing.", color: "#FFB52B" }
  ],
  [
    { id: "w2a", name: "Rogue Wi-Fi", icon: "📶", domain: "Network", correct: 2, options: ["Connect & ignore cert warning", "Disable all security", "Use VPN + verify network name"], explain: "Fake hotspots steal traffic; a VPN + certificate checks protect you on untrusted Wi-Fi.", color: "#4A8DFF" },
    { id: "w2b", name: "Suspicious USB", icon: "🔌", domain: "Physical", correct: 1, options: ["Plug it in to see what's on it", "Do not plug it in; report to IT", "Plug into admin laptop"], explain: "Unknown media may run malware automatically. Never plug found devices in.", color: "#A77BFF" }
  ],
  [
    { id: "w3a", name: "SQL Injection", icon: "💉", domain: "Coding", correct: 0, options: ["Parameterized query", "String concatenation", "Strip the word SELECT"], explain: "Prepared statements keep data separate from SQL logic — the real fix.", color: "#19B879" },
    { id: "w3b", name: "Secret Leak", icon: "🔓", domain: "Coding", correct: 1, options: ["Commit .env to git", "Use a secret manager + rotate key", "Paste key in Slack"], explain: "Leaked keys must be rotated and stored in a secret manager, never in source/control/chat.", color: "#FF4E77" }
  ],
  [
    { id: "w4a", name: "Ransomware", icon: "🦠", domain: "Incident", correct: 2, options: ["Pay immediately", "Delete all logs", "Isolate host, preserve evidence, notify IR"], explain: "Contain fast, keep evidence, then let responders eradicate and restore from tested backups.", color: "#FF7043" },
    { id: "w4b", name: "Default Admin", icon: "🛡️", domain: "Cloud", correct: 0, options: ["Rotate + MFA + least privilege", "Keep default for convenience", "Share one admin account"], explain: "Default credentials are public; rotate, enforce MFA, and give each identity least privilege.", color: "#6C4BE0" }
  ]
];

export function BastionDefenseGame({ game }: Readonly<{ game: ArcadeGame }>) {
  const [wave, setWave] = useState(0);
  const [enemy, setEnemy] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [hp, setHp] = useState(100);
  const [score, setScore] = useState(0);
  const [blocked, setBlocked] = useState(0);
  const [done, setDone] = useState(false);
  const total = WAVES.reduce((n, w) => n + w.length, 0);
  const current = WAVES[wave]?.[enemy];

  useEffect(() => {
    if (!done) return;
    const pct = Math.round((blocked / total) * 100);
    if (pct >= 60) gameSounds.playVictory();
    else gameSounds.playDefeat();
    const prev: ProgressSnapshot = readProgress();
    const badges = new Set(prev.badges);
    if (pct >= 60) badges.add(game.badge);
    saveProgress({
      xp: prev.xp + score + 180,
      lessonsCompleted: prev.lessonsCompleted + 4,
      accuracy: Math.round((prev.accuracy + pct) / 2),
      badges: [...badges],
      scores: { ...prev.scores, [game.slug]: Math.max(prev.scores[game.slug] ?? 0, pct) }
    });
  }, [done, blocked, game.badge, game.slug, score, total]);

  function choose(n: number) {
    if (pick !== null || !current) return;
    setPick(n);
    if (n === current.correct) {
      setScore((s) => s + 150);
      setBlocked((b) => b + 1);
      gameSounds.playCorrect();
    } else {
      setHp((h) => Math.max(0, h - 25));
      gameSounds.playWrong();
    }
  }
  function advance() {
    if (hp === 0 || wave + 1 >= WAVES.length) { setDone(true); return; }
    if (enemy + 1 < WAVES[wave]!.length) setEnemy(enemy + 1);
    else { setWave(wave + 1); setEnemy(0); }
    setPick(null);
  }
  function restart() { setWave(0); setEnemy(0); setPick(null); setHp(100); setScore(0); setBlocked(0); setDone(false); }

  return (
    <main className="console-shell mission-shell">
      <ArcadeHeader active="arcade" />
      <div className="section-head" style={{ marginTop: 22 }}>
        <div>
          <div className="eyebrow"><span className="eyebrow-rule" /> {game.genre} · {game.time} · {game.difficulty}</div>
          <h1 style={{ margin: "8px 0 6px", font: "900 clamp(32px, 4vw, 48px)/1.05 var(--display)", letterSpacing: "-1.5px" }}>{game.title}</h1>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>Pick real-life security habits to power your towers and hold 4 waves.</p>
        </div>
        <Link className="hero-button secondary" href="/">← BACK TO ARCADE</Link>
      </div>

      <div className="mission-board">
        <div className="mission-hud">
          <span className="hud-pill hearts">🏰 HP <b>{hp}/100</b></span>
          <span className="hud-pill combo">SCORE <b>{score}</b></span>
          <span className="hud-pill">WAVE <b>{Math.min(wave + 1, WAVES.length)}/{WAVES.length}</b></span>
          <div className="hud-bar" role="progressbar" aria-valuenow={blocked} aria-valuemin={0} aria-valuemax={total}><span style={{ width: `${(blocked / total) * 100}%` }} /></div>
          <span className="hud-pill">BLOCKED <b>{blocked}/{total}</b></span>
        </div>

        {!done && current ? (
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.1fr) minmax(0,1fr)", gap: 18, alignItems: "start" }}>
            <div>
              <svg viewBox="0 0 900 560" className="sweep-scene" role="img" aria-label="Cartoon castle defense scene">
                <defs>
                  <linearGradient id="bsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#1b1450"/><stop offset="100%" stopColor="#4f40a6"/></linearGradient>
                  <filter id="bshadow"><feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#000" floodOpacity=".2"/></filter>
                </defs>
                <rect width="900" height="560" rx="22" fill="url(#bsky)" />
                <circle cx="740" cy="100" r="44" fill="#fff3a8" />
                <path d="M0 400 Q220 350 440 410 T900 390 L900 560 L0 560Z" fill="#5ad8b4" />
                <path d="M0 460 Q260 420 520 470 T900 450 L900 560 L0 560Z" fill="#27b98d" />
                {/* castle */}
                <g transform="translate(70 230)" filter="url(#bshadow)">
                  <rect x="40" y="60" width="180" height="180" rx="10" fill="#e8e4ff" />
                  <rect x="20" y="20" width="50" height="220" rx="10" fill="#d8d2ff" />
                  <rect x="190" y="20" width="50" height="220" rx="10" fill="#d8d2ff" />
                  <path d="M20 20 L45 -20 L70 20 Z M190 20 L215 -20 L240 20 Z" fill="#ff6f91" />
                  <rect x="100" y="120" width="60" height="120" rx="30" fill="#6c4be0" />
                  <circle cx="45" cy="70" r="6" fill="#12c8b8" />
                  <circle cx="215" cy="70" r="6" fill="#12c8b8" />
                  {/* keeper */}
                  <circle cx="215" cy="-38" r="20" fill="#ffd7ba" />
                  <path d="M195 -46 Q215 -78 235 -46Z" fill="#ff4e77" />
                  <rect x="195" y="-18" width="40" height="48" rx="14" fill="#12c8b8" />
                  <circle cx="265" cy="-5" r="16" fill="#fff59a" opacity=".7"><animate attributeName="opacity" values=".3;.9;.3" dur="1.2s" repeatCount="indefinite"/></circle>
                </g>
                {/* incoming enemy */}
                <g transform="translate(620 210)" filter="url(#bshadow)">
                  <circle r="68" fill={current.color} opacity=".9" />
                  <circle r="78" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="10 10"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="8s" repeatCount="indefinite"/></circle>
                  <text x="0" y="20" textAnchor="middle" fontSize="62">{current.icon}</text>
                </g>
                <text x="450" y="520" textAnchor="middle" fill="#fff" fontFamily="ui-monospace,monospace" fontWeight="900" fontSize="18">CYBER ARCADE · BASTION DEFENSE</text>
              </svg>
              <div style={{ marginTop: 10, padding: "12px 14px", borderRadius: 12, background: "#fff3d6", border: "2px solid #ffd36a", font: "800 12px var(--mono)" }}>
                ⚡ Incoming: <b>{current.name}</b> ({current.domain}) · Choose the habit that blocks it.
              </div>
            </div>

            <div className="mission-question">
              <div className="eyebrow"><span className="eyebrow-rule" /> DEFENSE SPELL · {current.domain.toUpperCase()}</div>
              <h2 style={{ marginTop: 8 }}>How do you block {current.name}?</h2>
              <div className="mission-choices" style={{ marginTop: 12 }}>
                {current.options.map((opt, n) => {
                  const state = pick === null ? "" : n === current.correct ? "correct" : pick === n ? "wrong" : "";
                  return (
                    <button
                      key={n}
                      type="button"
                      className={`choice-button ${state}`}
                      onClick={() => choose(n)}
                      disabled={pick !== null}
                      style={{
                        transition: "all 0.3s ease",
                        transform: state === "correct" ? "scale(1.02)" : state === "wrong" ? "scale(0.98)" : "scale(1)",
                        background: state === "correct" ? "var(--success-soft)" : state === "wrong" ? "var(--error-soft)" : "white",
                        border: state === "correct" ? "2px solid var(--success)" : state === "wrong" ? "2px solid var(--error)" : "2px solid var(--line)",
                        opacity: pick !== null && state !== "correct" ? 0.6 : 1
                      }}
                    >
                      <span className="choice-key" style={{ fontSize: 16 }}>{String.fromCharCode(65 + n)}</span>
                      <span>{opt}</span>
                      {state === "correct" && <span style={{ marginLeft: "auto", color: "var(--success)", fontWeight: 900 }}>✓</span>}
                      {state === "wrong" && <span style={{ marginLeft: "auto", color: "var(--error)", fontWeight: 900 }}>✗</span>}
                    </button>
                  );
                })}
              </div>
              {pick !== null && (
                <div
                  className={`mission-feedback ${pick === current.correct ? "" : "wrong"}`}
                  role="status"
                  style={{
                    marginTop: 14,
                    padding: 14,
                    borderRadius: 12,
                    border: pick === current.correct ? "2px solid var(--success)" : "2px solid var(--error)",
                    background: pick === current.correct ? "var(--success-soft)" : "var(--error-soft)",
                    animation: "slideIn 0.3s ease"
                  }}
                >
                  <strong>{pick === current.correct ? "🛡️ THREAT BLOCKED! +150" : "💥 WALL HIT · -25 HP"}</strong>
                  <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.5 }}>{current.explain}</p>
                </div>
              )}
              {pick !== null && (
                <div className="mission-next">
                  <button
                    type="button"
                    className="hero-button"
                    onClick={advance}
                    style={{ animation: "pulse 1.5s infinite" }}
                  >
                    NEXT THREAT →
                  </button>
                </div>
              )}
              <style>{`
                @keyframes slideIn {
                  from { opacity: 0; transform: translateY(-8px); }
                  to { opacity: 1; transform: translateY(0); }
                }
                @keyframes pulse {
                  0%, 100% { opacity: 1; }
                  50% { opacity: 0.7; }
                }
              `}</style>
            </div>
          </div>
        ) : (
          <div className="mission-end">
            <div className="score-big">{blocked}/{total}</div>
            <div className="eyebrow" style={{ justifyContent: "center" }}>{hp > 0 ? "BASTION HELD" : "WALL BREACHED"}</div>
            <h2>{hp > 0 ? "Castle secured!" : "The wall fell — try again"}</h2>
            <p>You blocked {blocked} of {total} threats using real security habits across phishing, identity, network, coding and IR.</p>
            <div className="hero-actions" style={{ justifyContent: "center", marginTop: 20 }}>
              <button type="button" className="hero-button" onClick={restart}>↻ PLAY AGAIN</button>
              <Link className="hero-button secondary" href="/">← ARCADE HUB</Link>
            </div>
          </div>
        )}
      </div>

      {done && hp > 0 && <CertificateClaim score={Math.round((blocked / total) * 100)} flawless={blocked === total} badges={[game.badge]} compact />}
      <footer className="app-footer"><span>CYBER ARCADE · BASTION DEFENSE</span><span>ALL SCENARIOS ARE SIMULATED <span className="footer-check">✓</span></span></footer>
    </main>
  );
}
