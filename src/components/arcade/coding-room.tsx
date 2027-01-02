"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowCounterClockwise,
  Lightbulb,
  Diamond,
  Rocket,
  Key,
  Seal,
  SpeakerHigh,
  SpeakerSlash,
  Play,
  CheckCircle,
  XCircle,
  Trophy,
} from "@phosphor-icons/react";
import { type CodingGame, codingGames } from "@/lib/arcade/catalog";
import {
  trails,
  traceTrail,
  flights,
  maneuvers,
  navigate,
  visitors,
  admit,
  gates,
  type Frame,
} from "@/lib/arcade/puzzles";
import { gameSounds } from "@/lib/audio/game-sounds";
import { ArcadeNav } from "./nav";
import { readProgress, awardStage } from "./progress";
import "./room.css";

function stages(game: CodingGame) {
  if (game.slug === "byte-quest") return trails;
  return game.slug === "orbit-shift" ? flights : gates;
}

export function CodingRoom({ game }: { game: CodingGame }) {
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const levels = stages(game);
  useEffect(() => {
    const cleared = Math.round(((readProgress().scores[game.slug] || 0) * levels.length) / 100);
    if (cleared > 0 && cleared < levels.length) setIndex(cleared);
    setMuted(gameSounds.isMuted());
  }, [game.slug, levels.length]);
  return (
    <div className="ca">
      <ArcadeNav />
      <main className="room ca-width">
        <div className="room-top">
          <Link href="/#games-heading">
            <ArrowLeft />
            Game library
          </Link>
          <button
            aria-label={muted ? "Turn sound on" : "Mute sound"}
            onClick={() => setMuted(gameSounds.toggle())}
          >
            {muted ? <SpeakerSlash /> : <SpeakerHigh />}
          </button>
        </div>
        <div className="room-title">
          <h1>{game.title}</h1>
          <span>{game.skill}</span>
        </div>
        <Stage key={index} game={game} index={index} move={setIndex} />
      </main>
    </div>
  );
}

function Stage({
  game,
  index,
  move,
}: {
  game: CodingGame;
  index: number;
  move: (stage: number) => void;
}) {
  const levels = stages(game);
  const stage = levels[index];
  useEffect(() => {
    if (index > 0) window.scrollTo(0, 0);
  }, [index]);
  const last = index === levels.length - 1;
  const next = codingGames[codingGames.findIndex((g) => g.slug === game.slug) + 1];
  const byte = game.slug === "byte-quest";
  const orbit = game.slug === "orbit-shift";
  const [code, setCode] = useState(byte ? trails[index].starter : "");
  const [steps, setSteps] = useState<number[]>([]);
  const [rule, setRule] = useState(["key", index === 0 ? "||" : "&&", "seal"]);
  const [hint, setHint] = useState(false);
  const [frames, setFrames] = useState<Frame[]>([]);
  const [tick, setTick] = useState(-1);
  const [error, setError] = useState("");
  const [reward, setReward] = useState<number | null>(null);
  const won = reward !== null;
  const running = frames.length > 0 && tick < frames.length;
  const locked = running || won;
  const frame = frames[Math.min(tick, frames.length - 1)];
  const flight = orbit ? flights[index] : undefined;
  const path = flight ? navigate(flight.start, steps) : [];
  const goal = byte
    ? trails[index].goal
    : flight
      ? `Fly through every gold ring. Change the lane array in ${flight.max} move${flight.max > 1 ? "s" : ""} or fewer. Lane 0 is at the top.`
      : gates[index].goal;
  const delay = byte ? 470 : 540;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(
      () => {
        if (tick === frames.length - 1) {
          if (frame.error) {
            gameSounds.playWrong();
            setError(frame.error);
          } else {
            gameSounds.playCorrect();
            setReward(awardStage(game.slug, index + 1, levels.length, game.badge));
          }
        }
        setTick(tick + 1);
      },
      tick < 0 ? 120 : delay,
    );
    return () => window.clearTimeout(timer);
  }, [delay, frame, frames, game, index, levels.length, running, tick]);

  function edit() {
    setError("");
    setTick(-1);
    setFrames([]);
  }
  function reset() {
    edit();
    setCode(byte ? trails[index].starter : "");
    setRule(["key", index === 0 ? "||" : "&&", "seal"]);
    setSteps([]);
  }
  function run() {
    if (locked) return;
    if (window.innerWidth <= 920) {
      document.querySelector(".board")?.scrollIntoView({ block: "start" });
    }
    edit();
    try {
      if (byte) setFrames(traceTrail(code, index));
      else if (flight) {
        const trace: Frame[] = [];
        for (const [i, lane] of path.entries()) {
          const target = flight.target[i];
          const missed = lane !== target;
          trace.push({
            line: i,
            position: lane,
            message: `path[${i}] = ${lane}`,
            error: missed
              ? `Gate ${i + 1} is in lane ${target}. Your ship went to lane ${lane}. Adjust path[${i}].`
              : undefined,
          });
          if (missed) break;
        }
        setFrames(trace);
      } else {
        const trace: Frame[] = [];
        for (const [i, guest] of visitors.entries()) {
          const allowed = admit(guest, rule);
          const wrong = allowed !== gates[index].answers[i];
          trace.push({
            line: i,
            position: i,
            message: `Guest ${i + 1} · ${rule[0] === "key" ? guest.key : !guest.key} ${rule[1]} ${rule[2] === "seal" ? guest.seal : !guest.seal} → ${allowed}`,
            error: wrong
              ? `Guest ${i + 1} should be ${allowed ? "stopped" : "admitted"}. Your rule returned ${allowed}.`
              : undefined,
          });
          if (wrong) break;
        }
        setFrames(trace);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check your program.");
    }
  }
  return (
    <>
      <div className="room-steps" aria-label={`Level ${index + 1} of ${levels.length}`}>
        {levels.map((s, i) => (
          <div
            key={s.name}
            className={i < index || (won && i === index) ? "passed" : i === index ? "current" : ""}
          />
        ))}
      </div>
      <div className="arena">
        <section className="board">
          <div className="brief">
            <span>
              Level {index + 1} / {levels.length}
            </span>
            <h2>{stage.name}</h2>
            <p>{goal}</p>
          </div>
          {byte ? (
            <Trail map={trails[index].map} frame={frame} />
          ) : flight ? (
            <div className="sky" aria-label={"Target lanes " + flight.target.join(", ")}>
              {[0, 1, 2].map((lane) => (
                <div className="lane" key={lane}>
                  <span>{lane}</span>
                  {flight.target.map((y, i) => (
                    <div key={i}>
                      {y === lane && <i className={i <= tick && path[i] === y ? "hit" : ""} />}
                    </div>
                  ))}
                </div>
              ))}
              <div
                className="ship"
                style={{
                  left: frame ? ((frame.line + 1.5) * 100) / (path.length + 1) + "%" : "8%",
                  top: (((frame?.position ?? 1) + 0.5) * 100) / 3 + "%",
                }}
              >
                <Rocket weight="fill" />
              </div>
            </div>
          ) : (
            <div className="guests">
              {visitors.map((guest, i) => (
                <div
                  key={i}
                  className={
                    i <= tick ? (gates[index].answers[i] === admit(guest, rule) ? "right" : "miss") : ""
                  }
                >
                  <b>Guest {i + 1}</b>
                  <span>
                    {guest.key && <Key weight="fill" />}
                    {guest.seal && <Seal weight="fill" />}
                    {!guest.key && !guest.seal && "None"}
                  </span>
                  {i <= tick ? (admit(guest, rule) ? "Allowed" : "Stopped") : "Waiting"}
                </div>
              ))}
            </div>
          )}
          <div className="trace" aria-live="polite">
            <code>
              {frame?.message ??
                (byte
                  ? "Ready · starting on tile 0"
                  : flight
                    ? "Target = [" + flight.target.join(", ") + "]"
                    : "Key and seal icons show what each guest carries.")}
            </code>
          </div>
        </section>
        <section className="workbench">
          <div className="bench-title">
            <h2>{byte ? "Program" : flight ? "Flight computer" : "Gate rule"}</h2>
            <button disabled={locked} onClick={reset} aria-label="Reset puzzle">
              <ArrowCounterClockwise /> Reset
            </button>
          </div>
          {byte ? (
            <>
              <textarea
                aria-label="JavaScript program"
                value={code}
                rows={6}
                maxLength={600}
                readOnly={locked}
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                onChange={(e) => {
                  edit();
                  setCode(e.target.value);
                }}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") run();
                }}
              />
              <div className="snippets">
                {[
                  "step();",
                  "jump();",
                  ...(trails[index].loop ? ["for (let i = 0; i < 2; i++) {\n  step();\n}"] : []),
                ].map((snippet) => (
                  <button
                    key={snippet}
                    disabled={locked}
                    onClick={() => {
                      edit();
                      setCode([code.trimEnd(), snippet].filter(Boolean).join("\n").slice(0, 600));
                    }}
                  >
                    + {snippet.startsWith("for") ? "for loop" : snippet}
                  </button>
                ))}
              </div>
              <p className="guide">
                Type one call per line or tap a shortcut. Step moves one tile. Jump moves two.
              </p>
            </>
          ) : flight ? (
            <>
              <code className="route">path = [{path.join(", ")}]</code>
              <div className="operations">
                {maneuvers.map((item, i) => (
                  <button
                    key={item}
                    disabled={locked || steps.length >= flight.max}
                    onClick={() => {
                      edit();
                      setSteps([...steps, i]);
                    }}
                  >
                    <code>{item}</code>
                  </button>
                ))}
              </div>
              <p className="guide">
                {steps.length} / {flight.max} moves ·{" "}
                {steps.map((i) => ["Reverse", "Rotate left", "Mirror"][i]).join(" → ") ||
                  "Choose a transformation"}
              </p>
            </>
          ) : (
            <>
              <div className="expression">
                <code>if (</code>
                {[
                  ["key", "!key"],
                  ["&&", "||"],
                  ["seal", "!seal"],
                ].map((opts, i) => (
                  <select
                    key={i}
                    value={rule[i]}
                    disabled={locked}
                    aria-label={["Key test", "Logical operator", "Seal test"][i]}
                    onChange={(event) => {
                      edit();
                      setRule(rule.map((r, n) => (i === n ? event.target.value : r)));
                    }}
                  >
                    {opts.map((opt) => (
                      <option key={opt}>{opt}</option>
                    ))}
                  </select>
                ))}
                <code>)</code>
              </div>
              <code className="route">{"{ openGate(); }"}</code>
              <p className="guide">
                && means both, || means either, and ! flips a condition. Test your rule against all four
                guests.
              </p>
            </>
          )}
          {won ? (
            <div className="success" role="status">
              <strong>
                {last ? <Trophy weight="fill" /> : <CheckCircle weight="fill" />}
                {last ? game.badge + " unlocked" : "Level complete"}
                {reward ? ` · +${reward} XP` : ""}
              </strong>
              <p>{stage.lesson}</p>
              {last ? (
                <>
                  <Link
                    className="ca-btn primary"
                    href={next ? "/play/" + next.slug : "/#games-heading"}
                  >
                    {next ? "Play " + next.title : "Game library"}
                    <ArrowRight />
                  </Link>
                  <button className="replay" onClick={() => move(0)}>
                    Replay game
                  </button>
                </>
              ) : (
                <button className="ca-btn primary" onClick={() => move(index + 1)}>
                  Next level <ArrowRight />
                </button>
              )}
            </div>
          ) : (
            <>
              {error && (
                <p className="bug" role="alert">
                  <XCircle />
                  {error}
                </p>
              )}
              {hint && <p className="clue">{stage.hint}</p>}
              <div className="ca-actions">
                <button className="ca-btn primary" disabled={running} onClick={run}>
                  <Play weight="fill" />
                  {running ? "Running..." : byte ? "Run code" : flight ? "Launch" : "Test gate"}
                </button>
                <button className="ca-btn" aria-pressed={hint} onClick={() => setHint(!hint)}>
                  <Lightbulb />
                  {hint ? "Hide hint" : "Hint"}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}

function Trail({ map, frame }: { map: string; frame?: Frame }) {
  const position = frame?.position ?? 0;
  return (
    <div
      className="trail"
      aria-label={
        "Trail " +
        map
          .split("")
          .map((c) => (c === "_" ? "gap" : c === "*" ? "gem" : "start"))
          .join(", ")
      }
    >
      <div className="tiles" style={{ maxWidth: map.length * 88 }}>
        {map.split("").map((tile, i) => (
          <div key={i} className={tile === "_" ? "void" : "stone"}>
            {tile === "*" && (i > position || (frame?.error && i === position)) && (
              <Diamond weight="fill" />
            )}
            <span>{i}</span>
          </div>
        ))}
        <div className="runner" style={{ left: ((position + 0.5) * 100) / map.length + "%" }}>
          <div key={position} className={frame?.jump ? "jump" : frame ? "step" : ""}>
            <span className="byte-sprite" aria-label="Byte" role="img" />
          </div>
        </div>
      </div>
    </div>
  );
}
