"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CertificateClaim } from "@/components/arcade/certificate-claim";
import { readProgress, saveProgress, type ProgressSnapshot } from "@/components/arcade/progress";
import { getMissionQuestions, type ArcadeGame } from "@/lib/arcade/games";
import { gameSounds } from "@/lib/audio/game-sounds";

export function SignalSnipGame({ game }: Readonly<{ game: ArcadeGame }>) {
  const questions = useMemo(() => getMissionQuestions(game).slice(0, 8), [game]);
  const [i, setI] = useState(0);
  const [cut, setCut] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const q = questions[i];

  function finish(finalCorrect: number) {
    setDone(true);
    const pct = Math.round((finalCorrect / Math.max(1, questions.length)) * 100);
    if (pct >= 60) gameSounds.playVictory();
    else gameSounds.playDefeat();
    const prev: ProgressSnapshot = readProgress();
    const badges = new Set(prev.badges);
    if (pct >= 60) badges.add(game.badge);
    saveProgress({
      xp: prev.xp + pct * 2 + finalCorrect * 12,
      lessonsCompleted: prev.lessonsCompleted + game.lessons.length,
      accuracy: Math.round((prev.accuracy + pct) / 2),
      badges: [...badges],
      scores: { ...prev.scores, [game.slug]: Math.max(prev.scores[game.slug] ?? 0, pct) }
    });
  }

  function snip(choice: number) {
    if (solved || !q || cut.includes(choice)) return;
    const cuts = [...cut, choice];
    setCut(cuts);
    if (choice === q.correctAnswer) {
      setSolved(true);
      gameSounds.playWrong();
    } else if (cuts.length === q.options.length - 1) {
      setSolved(true);
      setCorrect((c) => c + 1);
      gameSounds.playCorrect();
    } else {
      gameSounds.playClick();
    }
  }
  function next() {
    if (i + 1 >= questions.length) { finish(correct); return; }
    setI((v) => v + 1); setCut([]); setSolved(false);
  }

  const pct = Math.round((correct / Math.max(1, questions.length)) * 100);

  return (
    <main className="console-shell mission-shell">

      <div className="section-head" style={{ marginTop: 22 }}>
        <div>
          <div className="eyebrow"><span className="eyebrow-rule" /> {game.genre} · {game.time} · {game.difficulty}</div>
          <h1 style={{ margin: "8px 0 6px", font: "900 clamp(32px, 4vw, 48px)/1.05 var(--display)", letterSpacing: "-1.5px" }}>{game.title}</h1>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>Snip the wrong wires before the infected devices wake up.</p>
        </div>
        <Link className="hero-button secondary" href="/#games-heading">← Game library</Link>
      </div>

      <div className="mission-board">
        {!done && q ? (
          <>
            <div className="mission-hud">
              <span className="hud-pill">DEVICE <b>{i + 1}/{questions.length}</b></span>
              <span className="hud-pill combo">SAVED <b>{correct}</b></span>
              <div className="hud-bar" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={questions.length}><span style={{ width: `${((i + 1) / questions.length) * 100}%` }} /></div>
              <span className="hud-pill hearts">{q.lessonTitle}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0,.9fr) minmax(0,1.1fr)", gap: 18 }}>
              <div>
                <svg viewBox="0 0 700 520" className="sweep-scene" role="img" aria-label="Cartoon wire-cutting puzzle">
                  <rect width="700" height="520" rx="22" fill="#1b1450" />
                  <circle cx="350" cy="240" r="150" fill="#2d2760" stroke="#6c4be0" strokeWidth="8" />
                  <circle cx="350" cy="240" r="110" fill="#ff4e77" opacity={solved ? .18 : .5}><animate attributeName="opacity" values=".25;.6;.25" dur="1.4s" repeatCount="indefinite"/></circle>
                  <text x="350" y="90" textAnchor="middle" fill="#fff59a" fontSize="30" fontWeight="900" fontFamily="ui-monospace,monospace">⚡ DEFUSE THE SIGNAL</text>
                  {q.options.map((opt, n) => {
                    const x = 170 + n * 120;
                    const isCut = cut.includes(n) || (solved && n !== q.correctAnswer);
                    return (
                      <g key={n}>
                        <path d={`M${x} 130 C${x} 220 ${x + 10} 310 ${x} 410`} stroke={isCut ? "#555" : ["#FF4E77","#12C8B8","#FFB52B","#7B61FF"][n % 4]} strokeWidth="14" fill="none" strokeLinecap="round" opacity={isCut ? .25 : 1} />
                        <text x={x} y="465" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="900" fontFamily="ui-monospace,monospace">{String.fromCharCode(65 + n)}{isCut ? " ✂" : ""}</text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="mission-question">
                <div className="eyebrow"><span className="eyebrow-rule" /> CUT EVERY WRONG ANSWER</div>
                <h2 style={{ marginTop: 8 }}>{q.question}</h2>
                <div className="mission-brief">{q.briefing}</div>
                <div className="mission-choices" style={{ marginTop: 12 }}>
                  {q.options.map((opt, n) => {
                    const state = !solved ? "" : n === q.correctAnswer ? "correct" : cut.includes(n) || n !== q.correctAnswer ? "wrong" : "";
                    return (
                      <button
                        key={n}
                        type="button"
                        className={`choice-button ${state}`}
                        onClick={() => snip(n)}
                        disabled={solved || cut.includes(n)}
                        style={{
                          transition: "all 0.3s ease",
                          transform: state === "correct" ? "scale(1.02)" : state === "wrong" ? "scale(0.98)" : "scale(1)",
                          background: state === "correct" ? "var(--success-soft)" : state === "wrong" ? "var(--error-soft)" : "white",
                          border: state === "correct" ? "2px solid var(--success)" : state === "wrong" ? "2px solid var(--error)" : "2px solid var(--line)",
                          opacity: cut.includes(n) ? 0.65 : 1, textDecoration: cut.includes(n) ? "line-through" : "none"
                        }}
                      >
                        <span className="choice-key" style={{ fontSize: 16 }}>{String.fromCharCode(65 + n)}</span>
                        <span>{opt}</span>
                        {solved && state === "correct" && <span style={{ marginLeft: "auto", color: "var(--success)", fontWeight: 900 }}>✓</span>}
                        {solved && state === "wrong" && <span style={{ marginLeft: "auto", color: "var(--error)", fontWeight: 900 }}>✂</span>}
                      </button>
                    );
                  })}
                </div>
                {solved && (
                  <div
                    className={`mission-feedback ${cut.includes(q.correctAnswer) ? "wrong" : ""}`}
                    role="status"
                    style={{
                      marginTop: 14,
                      padding: 14,
                      borderRadius: 12,
                      border: cut.includes(q.correctAnswer) ? "2px solid var(--error)" : "2px solid var(--success)",
                      background: cut.includes(q.correctAnswer) ? "var(--error-soft)" : "var(--success-soft)",
                      animation: "slideIn 0.3s ease"
                    }}
                  >
                    <strong>{cut.includes(q.correctAnswer) ? "✗ WRONG WIRE SNIPPED" : "✓ SAFE SIGNAL KEPT"}</strong>
                    <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.5 }}>{q.explanation}</p>
                  </div>
                )}
                {solved && (
                  <div className="mission-next">
                    <button
                      type="button"
                      className="hero-button"
                      onClick={next}
                      style={{ animation: "pulse 1.5s infinite" }}
                    >
                      {i + 1 >= questions.length ? "SEE RESULTS →" : "NEXT DEVICE →"}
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
            <div className="eyebrow" style={{ justifyContent: "center" }}>DEVICES SAVED</div>
            <h2>{pct >= 80 ? "All signals safe!" : pct >= 50 ? "Good triage" : "Keep practicing"}</h2>
            <p>{correct} of {questions.length} puzzles solved. Every safe wire was a real security decision.</p>
            <div className="hero-actions" style={{ justifyContent: "center", marginTop: 20 }}>
              <button type="button" className="hero-button" onClick={() => { setI(0); setCut([]); setSolved(false); setCorrect(0); setDone(false); }}>↻ PLAY AGAIN</button>
              <Link className="hero-button secondary" href="/#games-heading">← Game library</Link>
            </div>
          </div>
        )}
      </div>

      {done && <CertificateClaim score={pct} flawless={pct === 100} badges={pct >= 60 ? [game.badge] : []} compact />}
      <footer className="app-footer"><span>CYBER ARCADE · SIGNAL SNIP</span><span>ALL SCENARIOS ARE SIMULATED <span className="footer-check">✓</span></span></footer>
    </main>
  );
}
