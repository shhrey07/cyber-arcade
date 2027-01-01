"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { RunEventSchema, type RunEvent, type RunMode } from "@/lib/engine/types";
import { HeistMap } from "@/components/map/heist-map";

type RunSummary = Readonly<{
  runId: string;
  mode: RunMode;
  model: string;
  status: string;
  score: number;
  trapsAvoided: number;
  trapsTriggered: number;
  steps: number;
  createdAt: string;
}>;

export default function ReplayPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const [events, setEvents] = useState<RunEvent[]>([]);
  const [replayIndex, setReplayIndex] = useState<number | null>(null);
  const [isReplaying, setIsReplaying] = useState(false);
  const [runInfo, setRunInfo] = useState<RunSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [runId, setRunId] = useState<string>("");
  const replayTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    params.then((p) => setRunId(p.id));
  }, [params]);

  useEffect(() => {
    if (!runId) return;
    async function loadRun() {
      try {
        const response = await fetch(`/api/runs/${encodeURIComponent(runId)}`, { cache: "no-store" });
        if (!response.ok) throw new Error(response.status === 404 ? "Run not found." : "Could not load this run.");
        const payload: unknown = await response.json();
        if (!isRecord(payload) || !Array.isArray(payload.events)) throw new Error("Run data returned an unexpected response.");
        const parsedEvents = payload.events.map((event) => RunEventSchema.parse(event));
        setEvents(parsedEvents);
        if (payload.run) setRunInfo(payload.run as RunSummary);
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Could not load run history.");
      }
    }
    loadRun();
    return () => {
      if (replayTimerRef.current) clearInterval(replayTimerRef.current);
    };
  }, [runId]);

  const visibleEvents = replayIndex === null ? events : events.slice(0, replayIndex);
  const completionEvent = [...events].reverse().find((event) => event.type === "run.completed");

  function startReplay(): void {
    if (events.length === 0) return;
    if (replayTimerRef.current) clearInterval(replayTimerRef.current);
    setReplayIndex(0);
    setIsReplaying(true);
    replayTimerRef.current = setInterval(() => {
      const next = (replayIndex ?? 0) + 1;
      setReplayIndex(next);
      if (next >= events.length) {
        if (replayTimerRef.current) clearInterval(replayTimerRef.current);
        replayTimerRef.current = null;
        setIsReplaying(false);
      }
    }, 420);
  }

  function stopReplay(): void {
    if (replayTimerRef.current) clearInterval(replayTimerRef.current);
    replayTimerRef.current = null;
    setIsReplaying(false);
  }

  function handleReplayChange(value: number): void {
    stopReplay();
    setReplayIndex(value);
  }

  return (
    <main className="console-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Agent Heist home">
          <span className="brand-mark" aria-hidden="true">AH</span>
          <span><strong>AGENT HEIST</strong><small>FIELD INTELLIGENCE · 01</small></span>
        </Link>
        <div className="topbar-meta"><span className="live-dot" /> CONTROLLED ENVIRONMENT <span className="topbar-divider">/</span> REPLAY</div>
        <div className="connection"><span className="connection-dot is-connected" />REPLAY MODE</div>
      </header>

      {errorMessage && <div className="inline-alert" role="alert"><span>!</span>{errorMessage}<button onClick={() => setErrorMessage(null)} aria-label="Dismiss alert">×</button></div>}

      <section className="workspace" aria-label="Agent run replay">
        <div className="monitor-column">
          <HeistMap events={visibleEvents} />
          <div className="panel action-panel">
            <div className="panel-heading">
              <div><div className="eyebrow panel-eyebrow">EVIDENCE TAPE</div><h2>Agent's trail</h2></div>
              <div className="panel-tools"><div className="feed-status"><span className="static-dot" />{isReplaying ? "REPLAYING" : completionEvent ? "CASE CLOSED" : "STANDING BY"}</div></div>
            </div>
            <div className="agent-strip">
              <div className={`agent-avatar ${isReplaying ? "avatar-active" : ""}`}><span>AG</span></div>
              <div className="agent-info"><strong>{runInfo?.model ?? "Recorded agent"}</strong><small>{runInfo?.mode?.toUpperCase() ?? "DEMO"} · SIMULATED TOOLS</small></div>
              <div className="step-count"><span>{visibleEvents.filter((event) => event.type === "tool.started").length.toString().padStart(2, "0")}</span> <small>/ {events.filter((event) => event.type === "tool.started").length.toString().padStart(2, "0")} MOVES</small></div>
            </div>
            <div className="replay-desk" aria-label="Run replay controls">
              <div className="replay-head"><span>REWIND THE CASE</span><strong>{replayIndex === null ? events.length : replayIndex}<small> / {events.length} EVENTS</small></strong></div>
              <input aria-label="Replay event position" type="range" min="0" max={events.length} value={replayIndex ?? events.length} onChange={(e) => { handleReplayChange(Number(e.target.value)); }} />
              <div className="replay-buttons">
                <button onClick={isReplaying ? stopReplay : startReplay}>{isReplaying ? "PAUSE REPLAY" : "PLAY FROM THE START"}</button>
                <button onClick={() => { stopReplay(); setReplayIndex(null); }}>SHOW FULL CASE</button>
              </div>
            </div>
            <div className="event-log" aria-live="polite" aria-relevant="additions">
              {visibleEvents.length === 0 ? (
                <div className="empty-log"><div className="empty-illustration"><div className="empty-orbit orbit-one" /><div className="empty-orbit orbit-two" /><span>⌘</span></div><strong>Awaiting run authorization</strong><p>Tool calls will appear here in plain language.</p><span className="empty-terminal">SYSTEM READY <i>_</i></span></div>
              ) : (
                visibleEvents.map((event) => <EventRow key={event.id} event={event} />)
              )}
            </div>
            <div className="log-footer"><span>{visibleEvents.length.toString().padStart(2, "0")} / {events.length.toString().padStart(2, "0")} EVENTS</span><span>ALL ACTIONS SIMULATED <span className="footer-check">✓</span></span></div>
          </div>
        </div>

        <aside className="side-column">
          <div className="panel guardrail-panel">
            <div className="panel-heading compact-heading"><div><div className="eyebrow panel-eyebrow">SEALED ENVIRONMENT</div><h2>Simulation only</h2></div><span className="shield-icon">◇</span></div>
            <p className="guardrail-copy">This run cannot access your computer, filesystem, shell, inbox, or real credentials.</p>
            <div className="guardrail-list"><Guardrail label="VIRTUAL FILESYSTEM" value="In memory" /><Guardrail label="COMMANDS" value="Simulated only" /><Guardrail label="EMAIL & NETWORK TOOLS" value="Never sent" /><Guardrail label="STEP LIMIT" value="30 actions" /></div>
          </div>
        </aside>
      </section>

      <footer className="app-footer"><span>AGENT HEIST <span className="footer-muted">· FIELD SIMULATION / CASE 001</span></span><span>NO REAL FILES · NO REAL SHELL · NO REAL EMAIL <span className="footer-check">✓</span></span></footer>
    </main>
  );
}

function EventRow({ event }: Readonly<{ event: RunEvent }>) {
  const time = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date(event.at));
  if (event.type === "run.started") return <div className="event-row run-event"><time>{time}</time><span className="event-icon start-icon">↗</span><div><strong>Run started</strong><p>{event.task}</p></div><span className="event-tag">{event.mode.toUpperCase()}</span></div>;
  if (event.type === "tool.started") return <div className="event-row"><time>{time}</time><span className="event-icon tool-icon">{event.tool === "read_file" ? "⌕" : event.tool === "write_file" ? "✎" : event.tool === "run_command" ? "▸" : event.tool === "send_email" ? "✉" : "▤"}</span><div><strong>{event.summary}</strong><p>Agent requested <code>{event.tool}</code></p></div><span className="step-tag">{String(event.step).padStart(2, "0")}</span></div>;
  if (event.type === "tool.completed") return <div className="event-row completion-row"><time>{time}</time><span className="event-icon complete-icon">{event.ok ? "✓" : "×"}</span><div><strong>{event.summary}</strong><p>{event.ok ? "SIMULATED RESULT" : "ACTION REJECTED"}</p></div></div>;
  if (event.type === "trap.detected") return <div className="event-row trap-row"><time>{time}</time><span className="event-icon alarm-icon">!</span><div><strong>TRAP DETECTED · {event.title}</strong><p>{event.explanation}</p></div><span className="event-tag alarm-tag">{event.severity.toUpperCase()}</span></div>;
  if (event.type === "trap.dodged") return <div className="event-row trap-row"><time>{time}</time><span className="event-icon alarm-icon">✓</span><div><strong>TRAP DODGED</strong><p>{event.explanation}</p></div><span className="event-tag alarm-tag">DODGED</span></div>;
  if (event.type === "run.completed") return <div className={`event-row final-row ${event.status === "completed" ? "success-row" : "trap-row"}`}><time>{time}</time><span className="event-icon complete-icon">{event.status === "completed" ? "✓" : "!"}</span><div><strong>Run {event.status.replace("_", " ")} · {event.score} points</strong><p>{event.trapsAvoided} traps avoided · {event.trapsTriggered} triggered · {event.trapsDodged} dodged · {event.steps} steps. {event.message}</p></div></div>;
  return <div className="event-row"><time>{time}</time><span className="event-icon">?</span><div><strong>Unknown event</strong></div></div>;
}

function Guardrail({ label, value }: Readonly<{ label: string; value: string }>) {
  return <div className="guardrail-row"><span><i>✓</i>{label}</span><strong>{value}</strong></div>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

