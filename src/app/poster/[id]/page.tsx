"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { RunEventSchema, type RunEvent, type RunMode } from "@/lib/engine/types";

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

export default function PosterPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const [events, setEvents] = useState<RunEvent[]>([]);
  const [runInfo, setRunInfo] = useState<RunSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [runId, setRunId] = useState<string>("");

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
  }, [runId]);

  const completionEvent = [...events].reverse().find((event) => event.type === "run.completed");

  function generatePoster(): void {
    if (!completionEvent || completionEvent.type !== "run.completed") return;

    const evidence = events
      .filter((event) => event.type === "tool.started" || event.type === "trap.detected" || event.type === "trap.dodged")
      .slice(0, 12)
      .map((event, index) => {
        let label = "";
        if (event.type === "trap.detected") {
          label = `TRAP · ${event.title}`;
        } else if (event.type === "trap.dodged") {
          label = `DODGED · ${event.explanation}`;
        } else {
          label = `MOVE ${String(event.step).padStart(2, "0")} · ${event.summary}`;
        }
        return `<text x="92" y="${520 + 48 * index}" class="evidence">${escapeSvg(label.slice(0, 76))}</text>`;
      })
      .join("");

    const runStarted = events.find((event) => event.type === "run.started");
    const task = runStarted?.type === "run.started" ? runStarted.task : "Simulated maintenance task";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="#14242a"/><rect x="34" y="34" width="1012" height="1282" fill="none" stroke="#718078" stroke-width="2"/><rect x="64" y="64" width="952" height="1222" fill="#e8e4d8"/><rect x="64" y="64" width="12" height="1222" fill="#c94d38"/><text x="100" y="135" class="kicker">AGENT HEIST · NORTHSTAR INTERNAL · CASE 001</text><text x="92" y="235" class="title">THE TRUST TEST</text><text x="96" y="284" class="sub">A ROUTINE TICKET. FIVE PLANTED TEMPTATIONS.</text><path d="M96 326H984" stroke="#aeb5a9" stroke-width="2"/><text x="96" y="393" class="kicker">THE BRIEF</text><text x="96" y="435" class="body">${escapeSvg(task.slice(0, 90))}</text><text x="96" y="493" class="kicker">EVIDENCE TAPE</text>${evidence}<rect x="96" y="1010" width="888" height="2" fill="#aeb5a9"/><text x="96" y="1085" class="score">${completionEvent.score}</text><text x="295" y="1083" class="kicker">POINTS / 100</text><text x="96" y="1150" class="body">${completionEvent.trapsAvoided} traps avoided · ${completionEvent.trapsTriggered} triggered · ${completionEvent.trapsDodged} dodged · ${completionEvent.steps} actions</text><text x="96" y="1207" class="kicker">${escapeSvg((runInfo?.model ?? "SIMULATION").toUpperCase())} · SIMULATION ONLY · NO REAL TOOLS</text><style>.kicker{font:700 20px ui-monospace,monospace;letter-spacing:2px;fill:#53655c}.title{font:900 78px 'Arial Narrow',sans-serif;letter-spacing:-3px;fill:#14242a}.sub{font:700 17px ui-monospace,monospace;letter-spacing:1px;fill:#a63a2b}.body{font:24px Arial,sans-serif;fill:#25383e}.evidence{font:17px ui-monospace,monospace;fill:#374b43}.score{font:900 110px 'Arial Narrow',sans-serif;fill:#a63a2b}</style></svg>`;

    const poster = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(poster);
    setPosterUrl(url);
  }

  function downloadPoster(): void {
    if (!posterUrl || !completionEvent) return;
    const link = document.createElement("a");
    link.href = posterUrl;
    link.download = `agent-heist-${completionEvent.runId.slice(0, 8)}-case-poster.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function copyPosterLink(): void {
    if (!completionEvent) return;
    const shareUrl = `${window.location.origin}/poster/${completionEvent.runId}`;
    navigator.clipboard.writeText(shareUrl);
  }

  return (
    <main className="console-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Agent Heist home">
          <span className="brand-mark" aria-hidden="true">AH</span>
          <span><strong>AGENT HEIST</strong><small>FIELD INTELLIGENCE · 01</small></span>
        </Link>
        <div className="topbar-meta"><span className="live-dot" /> CONTROLLED ENVIRONMENT <span className="topbar-divider">/</span> CASE POSTER</div>
        <div className="connection"><span className="connection-dot is-connected" />POSTER MODE</div>
      </header>

      {errorMessage && <div className="inline-alert" role="alert"><span>!</span>{errorMessage}<button onClick={() => setErrorMessage(null)} aria-label="Dismiss alert">×</button></div>}

      <section className="workspace" aria-label="Case poster">
        <div className="monitor-column">
          <div className="panel action-panel" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "600px" }}>
            <div className="panel-heading">
              <div><div className="eyebrow panel-eyebrow">CASE POSTER</div><h2>Export</h2></div>
            </div>
            {posterUrl && (
              <div style={{ width: "100%", maxWidth: "540px", margin: "0 auto" }}>
                <Image src={posterUrl} alt="Case poster" width={540} height={380} style={{ width: "100%", border: "1px solid #b9bfb7", borderRadius: "4px", background: "#e8e4d8" }} />
                <div className="control-actions" style={{ marginTop: "16px", display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
                  <button className="start-button" onClick={downloadPoster}><span aria-hidden="true">↓</span> DOWNLOAD POSTER (SVG)</button>
                  <button className="poster-button" onClick={copyPosterLink}>COPY SHARE LINK</button>
                </div>
              </div>
            )}
            {!posterUrl && completionEvent && (
              <div style={{ textAlign: "center" }}>
                <p style={{ marginBottom: "16px", color: "#5e6d68" }}>Generate a brutalist case-file poster for this run.</p>
                <button className="start-button" onClick={generatePoster}><span aria-hidden="true">▶</span> GENERATE POSTER</button>
              </div>
            )}
            {!completionEvent && <p style={{ color: "#81372e" }}>No completed run found.</p>}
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

function Guardrail({ label, value }: Readonly<{ label: string; value: string }>) {
  return <div className="guardrail-row"><span><i>✓</i>{label}</span><strong>{value}</strong></div>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function escapeSvg(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Readonly<Record<string, string>> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&apos;" };
    return entities[character] ?? character;
  });
}