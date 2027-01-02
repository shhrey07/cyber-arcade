"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArcadeHeader } from "@/components/puter-auth-provider";
import { CertificateClaim } from "@/components/arcade/certificate-claim";
import { readProgress, saveProgress, type ProgressSnapshot } from "@/components/arcade/arcade-hub";
import { getMissionQuestions, type ArcadeGame, type MissionQuestion } from "@/lib/arcade/games";
import { gameSounds } from "@/lib/audio/game-sounds";

const LETTERS = ["A", "B", "C", "D", "E"] as const;
const MAX_HEARTS = 3;

function extractSignal(question: string): string | null {
  const backtick = question.match(/`([^`]{8,})`/);
  if (backtick) return backtick[1]!;
  const quoted = question.match(/["“]([^"”]{18,120})["”]/);
  if (quoted) return quoted[1]!;
  return null;
}

export function MissionPlayer({ game }: Readonly<{ game: ArcadeGame }>) {
  const questions = useMemo<MissionQuestion[]>(() => getMissionQuestions(game), [game]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [started, setStarted] = useState(false);

  const current = questions[index];
  const finalScore = Math.round((correctCount / Math.max(1, questions.length)) * 100);
  const xpEarned = finished ? Math.round(finalScore * 2 + correctCount * 10) : 0;

  const persistResult = useCallback((finalCorrect: number, remainingHearts: number) => {
    const resolvedScore = Math.round((finalCorrect / Math.max(1, questions.length)) * 100);
    const earnedXp = Math.round(resolvedScore * 2 + finalCorrect * 10);
    const prev: ProgressSnapshot = readProgress();
    const badges = new Set(prev.badges);
    if (resolvedScore >= 60) badges.add(game.badge);
    if (remainingHearts === MAX_HEARTS && resolvedScore === 100) badges.add("FLAWLESS RUN");
    const next: ProgressSnapshot = {
      xp: prev.xp + earnedXp,
      lessonsCompleted: prev.lessonsCompleted + game.lessons.length,
      accuracy: Math.round((prev.accuracy + resolvedScore) / 2),
      badges: [...badges],
      scores: { ...prev.scores, [game.slug]: Math.max(prev.scores[game.slug] ?? 0, resolvedScore) }
    };
    saveProgress(next);
  }, [game.badge, game.lessons.length, game.slug, questions.length]);

  useEffect(() => {
    if (!finished) return;
    persistResult(correctCount, hearts);
  }, [finished, correctCount, hearts, persistResult]);

  function answer(choice: number): void {
    if (selected !== null || !current) return;
    setSelected(choice);
    if (choice === current.correctAnswer) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setCorrectCount((count) => count + 1);
      setScore((points) => points + 100 + nextCombo * 20);
      gameSounds.playCorrect();
    } else {
      setCombo(0);
      setHearts((remaining) => Math.max(0, remaining - 1));
      gameSounds.playWrong();
    }
  }

  function advance(): void {
    if (hearts === 0 || index + 1 >= questions.length) {
      setFinished(true);
      if (finalScore >= 60) gameSounds.playVictory();
      else gameSounds.playDefeat();
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
    gameSounds.playClick();
  }

  function restart(): void {
    setIndex(0);
    setSelected(null);
    setHearts(MAX_HEARTS);
    setScore(0);
    setCombo(0);
    setCorrectCount(0);
    setFinished(false);
    setStarted(true);
  }

  const signal = current ? extractSignal(current.question) : null;

  return (
    <main className="console-shell mission-shell">
      <ArcadeHeader active="arcade" />

      <div className="section-head" style={{ marginTop: 22 }}>
        <div>
          <div className="eyebrow"><span className="eyebrow-rule" /> {game.genre} · {game.time} · {game.difficulty}</div>
          <h1 style={{ margin: "8px 0 6px", font: "900 clamp(32px, 4vw, 48px)/1.05 var(--display)", letterSpacing: "-1.5px" }}>{game.title}</h1>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>{game.tagline}</p>
        </div>
        <Link className="hero-button secondary" href="/#agent-heist">← BACK TO ARCADE</Link>
      </div>

      <div className="mission-board">
        {!started ? (
          <div style={{ display: "grid", gridTemplateColumns: "260px minmax(0,1fr)", gap: 22, alignItems: "center" }}>
            <div className="mission-art">
{/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={game.art} alt={`${game.title} illustrated game scene`} />
              <div className="mission-art-caption">MISSION BRIEFING</div>
            </div>
            <div>
              <div className="eyebrow">READY, OPERATIVE?</div>
              <h2 style={{ margin: "8px 0 10px", font: "900 30px var(--display)", letterSpacing: "-.8px" }}>{game.title}</h2>
              <p style={{ color: "var(--ink-soft)", fontSize: 14, lineHeight: 1.65 }}>{game.description}</p>
              <div className="game-meta" style={{ margin: "16px 0" }}>
                {game.habits.map((habit) => <span className="game-chip" key={habit}>✓ {habit}</span>)}
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                <button type="button" className="hero-button" onClick={() => setStarted(true)}>▶ START MISSION ({questions.length} ROUNDS)</button>
                <span style={{ color: "var(--muted)", font: "800 11px var(--mono)" }}>3 HEARTS · EARN THE {game.badge} BADGE</span>
              </div>
            </div>
          </div>
        ) : finished ? (
          <div className="mission-end">
            <div className="score-big">{finalScore}</div>
            <div className="eyebrow" style={{ justifyContent: "center" }}>MISSION SCORE</div>
            <h2>{finalScore >= 80 ? "Mission accomplished!" : finalScore >= 50 ? "Good instincts, keep training" : "The traps got you — try again"}</h2>
            <p>{correctCount} of {questions.length} scenarios called correctly. {finalScore >= 60 ? `You earned the ${game.badge} badge (+${xpEarned} XP).` : "Review the red flags and run it back to earn your badge."}</p>
            <div className="hero-stats" style={{ justifyContent: "center" }}>
              <span className="hero-stat">★ <b>{xpEarned}</b> XP EARNED</span>
              <span className="hero-stat">♥ <b>{hearts}</b> HEARTS LEFT</span>
              <span className="hero-stat">🏅 <b>{game.badge}</b></span>
            </div>
            <div className="hero-actions" style={{ justifyContent: "center", marginTop: 20 }}>
              <button type="button" className="hero-button" onClick={restart}>↻ PLAY AGAIN</button>
              <Link className="hero-button secondary" href="/">← ARCADE HUB</Link>
            </div>
          </div>
        ) : current ? (
          <>
            <div className="mission-hud">
              <span className="hud-pill hearts" title="Lives remaining">♥ <b>{"♥".repeat(hearts)}{"♡".repeat(MAX_HEARTS - hearts)}</b></span>
              <span className="hud-pill">POINTS <b>{score}</b></span>
              <span className="hud-pill combo">COMBO <b>×{combo}</b></span>
              <div className="hud-bar" role="progressbar" aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={questions.length}>
                <span style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
              </div>
              <span className="hud-pill">ROUND <b>{index + 1}/{questions.length}</b></span>
            </div>
            <div className="mission-stage">
              <div className="mission-art" style={{ position: "relative", overflow: "hidden" }}>
{/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={game.art} alt={`${game.title} illustrated game scene`} style={{ width: "100%", display: "block", filter: selected !== null && selected !== current.correctAnswer ? "saturate(.4) brightness(.85)" : "none", transition: "filter .25s" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(27,20,80,.05) 0%, rgba(27,20,80,.0) 35%, rgba(27,20,80,.35) 100%)", pointerEvents: "none" }} />
                <div style={{ position: "absolute", top: 12, left: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span className="hud-pill" style={{ background: "rgba(255,255,255,.92)" }}>🕹️ {game.genre}</span>
                  <span className="hud-pill" style={{ background: "rgba(255,255,255,.92)" }}>⚡ LIVE SCENE</span>
                </div>
                <div className="mission-art-caption">{current.lessonTitle}</div>
              </div>
              <div className="mission-question">
                <div className="eyebrow"><span className="eyebrow-rule" /> SIGNAL {String(index + 1).padStart(2, "0")} · {current.lessonTitle}</div>
                {signal && <div style={{ margin: "10px 0 14px", padding: "10px 14px", borderRadius: 12, background: "var(--ink)", color: "var(--cyan)", font: "800 12px var(--mono)", overflowWrap: "anywhere", boxShadow: "inset 0 0 0 2px #3a2f7a" }}><span style={{ color: "#b4a6ff" }}>&gt; </span>{signal}<span style={{ opacity: .6 }}> █</span></div>}
                <h2>{current.question}</h2>
                <div className="mission-brief" style={{ borderLeft: "4px solid var(--violet)", paddingLeft: 12 }}>{current.briefing}</div>
                <div className="mission-choices">
                  {current.options.map((option, choiceIndex) => {
                    const isChosen = selected === choiceIndex;
                    const isCorrect = choiceIndex === current.correctAnswer;
                    const state = selected === null ? "" : isCorrect ? "correct" : isChosen ? "wrong" : "";
                    return (
                      <button
                        key={option}
                        type="button"
                        className={`choice-button ${state}`}
                        onClick={() => answer(choiceIndex)}
                        disabled={selected !== null}
                      >
                        <span className="choice-key">{LETTERS[choiceIndex]}</span>
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
                {selected !== null && (
                  <div className={`mission-feedback ${selected === current.correctAnswer ? "" : "wrong"}`} role="status">
                    <strong>{selected === current.correctAnswer ? "✓ GOOD CATCH! +100 PTS" : "✗ TRAP TRIGGERED · -1 HEART"}</strong>
                    {current.explanation}
                    <div style={{ marginTop: 8, fontSize: 11.5 }}>
                      <b>Watch for:</b> {current.redFlags[0]}<br />
                      <b>Safe move:</b> {current.safePatterns[0]}
                    </div>
                  </div>
                )}
                {selected !== null && (
                  <div className="mission-next">
                    <button type="button" className="hero-button" onClick={advance}>
                      {hearts === 0 || index + 1 >= questions.length ? "SEE RESULTS →" : "NEXT SIGNAL →"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : null}
      </div>

      {finished && <CertificateClaim score={finalScore} flawless={hearts === MAX_HEARTS && finalScore === 100} badges={[game.badge]} compact />}

      <footer className="app-footer"><span>CYBER ARCADE · {game.title.toUpperCase()}</span><span>ALL SCENARIOS ARE SIMULATED <span className="footer-check">✓</span></span></footer>
    </main>
  );
}
