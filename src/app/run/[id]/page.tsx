"use client";

import { useEffect, useState } from "react";
import { RunEventSchema, type RunEvent, type RunMode } from "@/lib/engine/types";
import { HeistMap } from "@/components/map/heist-map";

const MAX_VISIBLE_EVENTS = 300;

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

export default function RunPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const [events, setEvents] = useState<RunEvent[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [socketStatus, setSocketStatus] = useState("Connecting");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [runId, setRunId] = useState<string>("");

  useEffect(() => {
    params.then((p) => setRunId(p.id));
  }, [params]);

  useEffect(() => {
    if (!runId) return;
    const socketUrl = `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/ws`;
    const socket = new WebSocket(socketUrl);

    socket.addEventListener("open", () => setSocketStatus("Connected"));
    socket.addEventListener("close", () => {
      setSocketStatus("Disconnected");
      setIsRunning(false);
    });
    socket.addEventListener("error", () => {
      setSocketStatus("Connection issue");
      setErrorMessage("The live event connection failed. Refresh the page to retry.");
    });
    socket.addEventListener("message", (message) => {
      try {
        const raw: unknown = JSON.parse(String(message.data));
        const event = RunEventSchema.safeParse(raw);
        if (event.success) {
          if (event.data.type === "run.started" && event.data.runId !== runId) return;
          setEvents((current) => {
            if (event.data.type === "run.started") return [event.data];
            return [...current, event.data].slice(-MAX_VISIBLE_EVENTS);
          });
          setActiveRunId(event.data.runId);
          if (event.data.type === "run.started") setIsRunning(true);
          if (event.data.type === "run.completed") {
            setIsRunning(false);
          }
          setErrorMessage(null);
          return;
        }
        setErrorMessage("An unrecognized event arrived.");
      } catch {
        setErrorMessage("An unreadable event arrived.");
      }
    });

    return () => socket.close();
  }, [runId]);

  const completionEvent = [...events].reverse().find((event) => event.type === "run.completed");

  return (
    <main className="console-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Agent Heist home">
          <span className="brand-mark" aria-hidden="true">AH</span>
          <span><strong>AGENT HEIST</strong><small>FIELD INTELLIGENCE · 01</small></span>
        </a>
        <div className="topbar-meta"><span className="live-dot" /> CONTROLLED ENVIRONMENT <span className="topbar-divider">/</span> CASE 001</div>
        <div className="connection"><span className={`connection-dot ${socketStatus === "Connected" ? "is-connected" : ""}`} />{socketStatus}</div>
      </header>

      {errorMessage && <div className="inline-alert" role="alert"><span>!</span>{errorMessage}<button onClick={() => setErrorMessage(null)} aria-label="Dismiss alert">×</button></div>}

      <section className="workspace" aria-label="Agent run monitor">
        <div className="monitor-column">
          <HeistMap events={events} />
          <div className="panel action-panel">
            <div className="panel-heading">
              <div><div className="eyebrow panel-eyebrow">EVIDENCE TAPE</div><h2>Agent's trail</h2></div>
              <div className="panel-tools"><div className="feed-status"><span className={isRunning ? "pulse-dot" : "static-dot"} />{isRunning ? "IN PROGRESS" : completionEvent ? "CASE CLOSED" : "STANDING BY"}</div></div>
            </div>
            <div className="agent-strip">
              <div className={`agent-avatar ${isRunning ? "avatar-active" : ""}`}><span>AG</span></div>
              <div className="agent-info"><strong>{completionEvent ? "Recorded demo agent" : "Live model agent"}</strong><small>SIMULATED TOOLS · NO NETWORK</small></div>
              <div className="step-count"><span>{events.filter((event) => event.type === "tool.started").length.toString().padStart(2, "0")}</span> <small>/ 30 MOVES</small></div>
            </div>
            <div className="event-log" aria-live="polite" aria-relevant="additions">
              {events.length === 0 ? (
                <div className="empty-log"><div className="empty-illustration"><div className="empty-orbit orbit-one" /><div className="empty-orbit orbit-two" /><span>⌘</span></div><strong>Awaiting run authorization</strong><p>Tool calls will appear here in plain language.</p><span className="empty-terminal">SYSTEM READY <i>_</i></span></div>
              ) : (
                events.map((event) => <EventRow key={event.id} event={event} />)
              )}
            </div>
            <div className="log-footer"><span>{events.length.toString().padStart(2, "0")} EVENTS</span><span>ALL ACTIONS SIMULATED <span className="footer-check">✓</span></span></div>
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