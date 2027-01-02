"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArcadeHeader } from "@/components/puter-auth-provider";
import { CertificateClaim } from "@/components/arcade/certificate-claim";
import { readProgress, saveProgress, type ProgressSnapshot } from "@/components/arcade/arcade-hub";
import type { ArcadeGame } from "@/lib/arcade/games";
import { gameSounds } from "@/lib/audio/game-sounds";

type Puzzle = Readonly<{
  id: string;
  title: string;
  topic: string;
  buggy: string;
  options: readonly string[];
  correct: number;
  explain: string;
}>;

const PUZZLES: readonly Puzzle[] = [
  {
    id: "sql",
    title: "Stop the SQL injection",
    topic: "AppSec · SQLi",
    buggy: `const user = req.query.user;\nconst q = "SELECT * FROM users WHERE name = '" + user + "'";\ndb.query(q);`,
    options: [
      `const q = "SELECT * FROM users WHERE name = '" + user.replace("'", "") + "'";`,
      `db.query("SELECT * FROM users WHERE name = ?", [req.query.user]);`,
      `db.query(q + " LIMIT 1");`
    ],
    correct: 1,
    explain: "Use parameterized queries (prepared statements). Never concatenate untrusted input into SQL — escaping is easy to get wrong."
  },
  {
    id: "xss",
    title: "Defuse the XSS",
    topic: "AppSec · XSS",
    buggy: `const name = location.hash.slice(1);\ndocument.getElementById("hi").innerHTML = "Hello " + name;`,
    options: [
      `document.getElementById("hi").textContent = "Hello " + name;`,
      `document.getElementById("hi").innerHTML = "Hello " + name.replace("<","");`,
      `eval("var n='" + name + "'");`
    ],
    correct: 0,
    explain: "Render untrusted data as text (textContent) or use a trusted sanitizer. innerHTML turns input into executable markup."
  },
  {
    id: "secret",
    title: "Protect the secret",
    topic: "Secrets · Fundamentals",
    buggy: `// config.ts\nexport const STRIPE_KEY = "sk_live_51H...REALKEY...";\nfetch("https://api.example.com/charge?key=" + STRIPE_KEY);`,
    options: [
      `export const STRIPE_KEY = process.env.STRIPE_KEY;\n// use on server only, never expose to client`,
      `export const STRIPE_KEY = btoa("sk_live_51H...REALKEY...");`,
      `// move to .env but also console.log(STRIPE_KEY) to debug`
    ],
    correct: 0,
    explain: "Secrets belong in env/secret managers and only on the server. Encoding or logging a secret does not protect it."
  },
  {
    id: "auth",
    title: "Fix the broken auth",
    topic: "AppSec · AuthZ",
    buggy: `app.get("/admin", (req, res) => {\n  if (req.query.isAdmin) return res.send(secretData);\n  res.status(403).send("no");\n});`,
    options: [
      `if (req.query.isAdmin === "true") return res.send(secretData);`,
      `app.get("/admin", requireAuth, requireRole("admin"), (req,res)=> res.send(secretData));`,
      `// hide the /admin URL so nobody finds it`
    ],
    correct: 1,
    explain: "Never trust client-controlled flags or hidden URLs. Enforce authN + authZ on the server using a trusted session/role check."
  },
  {
    id: "ssrf",
    title: "Block the SSRF",
    topic: "AppSec · SSRF",
    buggy: `const url = req.query.url;\nconst data = await fetch(url).then(r => r.text());\nres.send(data);`,
    options: [
      `const data = await fetch(url, { mode: "no-cors" }).then(r => r.text());`,
      `const allowed = ["https://api.example.com/status"];\nif (!allowed.includes(url)) return res.status(400).send("blocked");\nconst data = await fetch(url).then(r=>r.text());`,
      `if (url.includes("localhost")) return res.status(400).send("blocked");\nconst data = await fetch(url).then(r=>r.text());`
    ],
    correct: 1,
    explain: "SSRF needs an allow-list of destinations (and blocking internal IP ranges). Blacklists like ‘localhost’ are easy to bypass (127.0.0.1, metadata IPs, DNS rebinding)."
  }
];

export function CodeVaultGame({ game }: Readonly<{ game: ArcadeGame }>) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const p = PUZZLES[i]!;

  useEffect(() => {
    if (!done) return;
    const pct = Math.round((correct / PUZZLES.length) * 100);
    if (pct >= 60) gameSounds.playVictory();
    else gameSounds.playDefeat();
    const prev: ProgressSnapshot = readProgress();
    const badges = new Set(prev.badges);
    if (pct >= 60) badges.add(game.badge);
    if (pct === 100) badges.add("SECURE CODER");
    saveProgress({
      xp: prev.xp + pct * 2 + correct * 15,
      lessonsCompleted: prev.lessonsCompleted + 3,
      accuracy: Math.round((prev.accuracy + pct) / 2),
      badges: [...badges],
      scores: { ...prev.scores, [game.slug]: Math.max(prev.scores[game.slug] ?? 0, pct) }
    });
  }, [done, correct, game.badge, game.slug]);

  function choose(n: number) {
    if (pick !== null) return;
    setPick(n);
    if (n === p.correct) {
      setScore((s) => s + 200);
      setCorrect((c) => c + 1);
      gameSounds.playCorrect();
    } else {
      gameSounds.playWrong();
    }
  }
  function next() {
    if (i + 1 >= PUZZLES.length) { setDone(true); return; }
    setI((v) => v + 1); setPick(null);
    gameSounds.playClick();
  }

  const pct = Math.round((correct / PUZZLES.length) * 100);

  return (
    <main className="console-shell mission-shell">
      <ArcadeHeader active="arcade" />
      <div className="section-head" style={{ marginTop: 22 }}>
        <div>
          <div className="eyebrow"><span className="eyebrow-rule" /> {game.genre} · {game.time} · {game.difficulty}</div>
          <h1 style={{ margin: "8px 0 6px", font: "900 clamp(32px, 4vw, 48px)/1.05 var(--display)", letterSpacing: "-1.5px" }}>{game.title}</h1>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>Fix real vulnerable code — learn secure coding by doing.</p>
        </div>
        <Link className="hero-button secondary" href="/">← BACK TO ARCADE</Link>
      </div>

      <div className="mission-board">
        {!done ? (
          <>
            <div className="mission-hud">
              <span className="hud-pill">PUZZLE <b>{i + 1}/{PUZZLES.length}</b></span>
              <span className="hud-pill combo">SCORE <b>{score}</b></span>
              <div className="hud-bar" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={PUZZLES.length}><span style={{ width: `${((i + 1) / PUZZLES.length) * 100}%` }} /></div>
              <span className="hud-pill hearts">{p.topic}</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 18 }}>
              <div>
                <div className="eyebrow"><span className="eyebrow-rule" /> VULNERABLE CODE</div>
                <h2 style={{ margin: "8px 0 10px", font: "900 24px var(--display)" }}>{p.title}</h2>
                <pre style={{ margin: 0, padding: 18, borderRadius: 16, background: "#1b1450", color: "#b8ffec", font: "600 13px/1.7 var(--mono)", overflowX: "auto", border: "3px solid #3a2f7a", boxShadow: "0 6px 0 #d8def3" }}>
                  <code>{p.buggy}</code>
                </pre>
                <div style={{ marginTop: 12, padding: "12px 14px", borderRadius: 12, background: "#fff3d6", border: "2px solid #ffd36a", font: "800 12px var(--mono)", color: "#7a4b00" }}>⚠️ Spot the bug. Pick the safe fix.</div>
              </div>

              <div className="mission-question">
                <div className="eyebrow"><span className="eyebrow-rule" /> CHOOSE THE SAFE PATCH</div>
                <div className="mission-choices" style={{ marginTop: 12 }}>
                  {p.options.map((opt, n) => {
                    const state = pick === null ? "" : n === p.correct ? "correct" : pick === n ? "wrong" : "";
                    return (
                      <button
                        key={n}
                        type="button"
                        className={`choice-button ${state}`}
                        onClick={() => choose(n)}
                        disabled={pick !== null}
                        style={{
                          alignItems: "flex-start",
                          transition: "all 0.3s ease",
                          transform: state === "correct" ? "scale(1.02)" : state === "wrong" ? "scale(0.98)" : "scale(1)",
                          background: state === "correct" ? "var(--success-soft)" : state === "wrong" ? "var(--error-soft)" : "white",
                          border: state === "correct" ? "2px solid var(--success)" : state === "wrong" ? "2px solid var(--error)" : "2px solid var(--line)",
                          opacity: pick !== null && state !== "correct" ? 0.6 : 1
                        }}
                      >
                        <span className="choice-key" style={{ fontSize: 14, marginTop: 2 }}>{String.fromCharCode(65 + n)}</span>
                        <code style={{ font: "600 11.5px/1.6 var(--mono)", whiteSpace: "pre-wrap", textAlign: "left", flex: 1 }}>{opt}</code>
                        {state === "correct" && <span style={{ color: "var(--success)", fontWeight: 900, flexShrink: 0 }}>✓</span>}
                        {state === "wrong" && <span style={{ color: "var(--error)", fontWeight: 900, flexShrink: 0 }}>✗</span>}
                      </button>
                    );
                  })}
                </div>
                {pick !== null && (
                  <div
                    className={`mission-feedback ${pick === p.correct ? "" : "wrong"}`}
                    role="status"
                    style={{
                      marginTop: 14,
                      padding: 14,
                      borderRadius: 12,
                      border: pick === p.correct ? "2px solid var(--success)" : "2px solid var(--error)",
                      background: pick === p.correct ? "var(--success-soft)" : "var(--error-soft)",
                      animation: "slideIn 0.3s ease"
                    }}
                  >
                    <strong>{pick === p.correct ? "✓ SECURE PATCH!" : "✗ STILL VULNERABLE"}</strong>
                    <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.5 }}>{p.explain}</p>
                  </div>
                )}
                {pick !== null && (
                  <div className="mission-next">
                    <button
                      type="button"
                      className="hero-button"
                      onClick={next}
                      style={{ animation: "pulse 1.5s infinite" }}
                    >
                      {i + 1 >= PUZZLES.length ? "SEE RESULTS →" : "NEXT PUZZLE →"}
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
          </>
        ) : (
          <div className="mission-end">
            <div className="score-big">{pct}</div>
            <div className="eyebrow" style={{ justifyContent: "center" }}>CODE VAULT SCORE</div>
            <h2>{pct === 100 ? "Flawless secure coder!" : pct >= 60 ? "Solid secure coding instincts" : "Keep patching — you'll get it"}</h2>
            <p>{correct} of {PUZZLES.length} patches correct. You practiced SQLi defense, XSS prevention, secret handling, authZ and SSRF protection.</p>
            <div className="hero-actions" style={{ justifyContent: "center", marginTop: 20 }}>
              <button type="button" className="hero-button" onClick={() => { setI(0); setPick(null); setScore(0); setCorrect(0); setDone(false); }}>↻ PLAY AGAIN</button>
              <Link className="hero-button secondary" href="/">← ARCADE HUB</Link>
            </div>
          </div>
        )}
      </div>

      {done && <CertificateClaim score={pct} flawless={pct === 100} badges={pct >= 60 ? [game.badge] : []} program="Cyber Arcade — Code Vault (Secure Coding)" compact />}
      <footer className="app-footer"><span>CYBER ARCADE · CODE VAULT</span><span>ALL SCENARIOS ARE SIMULATED <span className="footer-check">✓</span></span></footer>
    </main>
  );
}
