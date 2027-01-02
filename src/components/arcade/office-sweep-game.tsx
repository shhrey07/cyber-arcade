"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CertificateClaim } from "@/components/arcade/certificate-claim";
import { readProgress, saveProgress, type ProgressSnapshot } from "@/components/arcade/progress";
import { gameSounds } from "@/lib/audio/game-sounds";
import type { ArcadeGame } from "@/lib/arcade/games";

type Hotspot = Readonly<{
  id: string;
  label: string;
  lesson: string;
  fix: string;
  why: string;
  x: number; // percent
  y: number;
  icon: string;
}>;

type Room = Readonly<{ name: string; hint: string; hotspots: readonly Hotspot[] }>;

const ROOMS: readonly Room[] = [
  {
    name: "Floor 1 · Open Office",
    hint: "The team left in a hurry. Spot the obvious hygiene fails.",
    hotspots: [
      { id: "sticky", label: "Sticky-note password", lesson: "Passwords & reuse", fix: "Use a password manager + MFA", why: "Passwords on notes/monitors get shoulder-surfed and reused in breaches.", x: 18, y: 42, icon: "📝" },
      { id: "screen", label: "Unlocked screen", lesson: "Physical security", fix: "Lock the screen (Win+L / Ctrl+Cmd+Q)", why: "An unlocked session lets anyone act as you — the easiest ‘hack’ in the building.", x: 46, y: 38, icon: "💻" },
      { id: "usb", label: "Mystery USB drive", lesson: "Malware / baiting", fix: "Never plug unknown media; hand to IT", why: "Dropped USBs are a classic baiting attack that can install malware instantly.", x: 63, y: 68, icon: "🔌" },
      { id: "print", label: "Sensitive printout", lesson: "Data handling", fix: "Shred / secure documents", why: "Printed PII and secrets leak via trash, printers and camera rolls.", x: 78, y: 58, icon: "📄" }
    ]
  },
  {
    name: "Floor 2 · Dev Desk",
    hint: "Now the real cyber mistakes show up.",
    hotspots: [
      { id: "env", label: ".env open on screen", lesson: "Secrets management", fix: "Move secrets to a vault; never paste in chat", why: "API keys in .env files are crown jewels — one leak = full compromise.", x: 35, y: 34, icon: "🔑" },
      { id: "phish", label: "Phishing email", lesson: "Phishing", fix: "Check sender + link; report it", why: "Urgent ‘CEO’ requests and weird domains are social-engineering tells.", x: 57, y: 48, icon: "🎣" },
      { id: "http", label: "http:// admin panel", lesson: "Network/TLS", fix: "Use HTTPS + HSTS", why: "Plain HTTP leaks creds/session cookies to anyone on the network.", x: 23, y: 62, icon: "🌐" },
      { id: "backup", label: "Backup drive unplugged", lesson: "Resilience", fix: "Test backups; follow 3-2-1 rule", why: "No tested backups turns ransomware into a business-ending event.", x: 82, y: 66, icon: "💾" }
    ]
  },
  {
    name: "Floor 3 · Server Nook",
    hint: "Last sweep. Lock the doors before you go home.",
    hotspots: [
      { id: "door", label: "Server room unlocked", lesson: "Physical access", fix: "Badge + lock + log access", why: "Physical access bypasses almost every digital control.", x: 16, y: 46, icon: "🚪" },
      { id: "port", label: "Open debug port", lesson: "Hardening", fix: "Close unused ports; firewall", why: "Exposed admin/debug ports are easy entry points for attackers.", x: 44, y: 60, icon: "🔓" },
      { id: "default", label: "Default password", lesson: "Auth hygiene", fix: "Rotate defaults; enforce strong auth", why: "Default creds are public knowledge — bots try them first.", x: 68, y: 40, icon: "⚠️" },
      { id: "update", label: "Update pending", lesson: "Patching", fix: "Patch promptly / auto-update", why: "Unpatched systems get hit by known, weaponized vulnerabilities.", x: 84, y: 54, icon: "🛡️" }
    ]
  }
];

function Scene({ room, found, onFind, pulse }: { room: Room; found: Set<string>; onFind: (h: Hotspot) => void; pulse: string | null }) {
  return (
    <svg viewBox="0 0 1000 620" className="sweep-scene" role="group" aria-label={`${room.name} cartoon office scene`}>
      <defs>
        <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#1b1450" />
          <stop offset="100%" stopColor="#4a3b9a" />
        </linearGradient>
        <linearGradient id="glow" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#fff3a8" />
          <stop offset="100%" stopColor="#ffd36a" />
        </linearGradient>
        <filter id="soft"><feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#000" floodOpacity=".18"/></filter>
      </defs>
      <rect width="1000" height="620" rx="28" fill="url(#sky)" />
      {/* stars */}
      {[80,160,260,420,560,700,820,910].map((x,i)=>(<circle key={x} cx={x} cy={40+(i%3)*18} r={i%2?2:3} fill="#fff7b1" opacity=".9"/>))}
      <circle cx="860" cy="90" r="34" fill="#FFF2A8" />
      <circle cx="876" cy="80" r="30" fill="#4a3b9a" />
      {/* window */}
      <rect x="700" y="90" width="250" height="170" rx="16" fill="#8fd7ff" stroke="#e8e6ff" strokeWidth="10" />
      <line x1="825" y1="90" x2="825" y2="260" stroke="#e8e6ff" strokeWidth="8" />
      <line x1="700" y1="175" x2="950" y2="175" stroke="#e8e6ff" strokeWidth="8" />
      {/* floor */}
      <rect x="0" y="430" width="1000" height="190" fill="#d9d2ff" />
      <rect x="0" y="430" width="1000" height="18" fill="#b9adee" />
      {/* desk */}
      <g filter="url(#soft)">
        <rect x="120" y="360" width="760" height="34" rx="12" fill="#ffb07a" />
        <rect x="170" y="394" width="40" height="120" rx="10" fill="#ff9a63" />
        <rect x="790" y="394" width="40" height="120" rx="10" fill="#ff9a63" />
        <rect x="470" y="394" width="60" height="120" rx="10" fill="#ff9a63" />
      </g>
      {/* monitor */}
      <g transform="translate(410 210)" filter="url(#soft)">
        <rect x="0" y="0" width="210" height="140" rx="14" fill="#2d2760" />
        <rect x="12" y="12" width="186" height="100" rx="8" fill="#7de8ff" />
        <rect x="24" y="28" width="90" height="10" rx="5" fill="#ffffff" opacity=".9" />
        <rect x="24" y="48" width="130" height="10" rx="5" fill="#ffffff" opacity=".7" />
        <rect x="24" y="68" width="70" height="10" rx="5" fill="#ff8fb0" opacity=".9" />
        <rect x="90" y="140" width="30" height="18" rx="4" fill="#2d2760" />
        <rect x="60" y="154" width="90" height="12" rx="6" fill="#2d2760" />
      </g>
      {/* plant */}
      <g transform="translate(900 300)" filter="url(#soft)">
        <rect x="10" y="90" width="60" height="70" rx="10" fill="#ff8a5c" />
        <ellipse cx="40" cy="60" rx="26" ry="34" fill="#36d399" />
        <ellipse cx="18" cy="78" rx="18" ry="24" fill="#19b879" />
        <ellipse cx="64" cy="78" rx="18" ry="24" fill="#19b879" />
      </g>
      {/* server cabinet */}
      <g transform="translate(70 240)" filter="url(#soft)">
        <rect x="0" y="0" width="110" height="200" rx="14" fill="#5a55a8" />
        {[20,50,80,110,140].map((y,i)=>(<rect key={y} x="14" y={y} width="82" height="18" rx="6" fill={i===2?"#ff7aa8":"#7ee7ff"} opacity={i===2?1:.7}/>))}
        <circle cx="90" cy="170" r="5" fill="#6dffb3" />
      </g>
      {/* papers/props */}
      <g filter="url(#soft)">
        <rect x="250" y="330" width="90" height="60" rx="6" fill="#fff" transform="rotate(-8 295 360)" />
        <rect x="640" y="332" width="80" height="54" rx="6" fill="#fff7bf" transform="rotate(10 680 360)" />
        <rect x="720" y="420" width="110" height="70" rx="8" fill="#b6e3ff" />
      </g>
      {/* character */}
      <g transform="translate(520 430)" filter="url(#soft)">
        <ellipse cx="0" cy="132" rx="70" ry="16" fill="#000" opacity=".15" />
        <rect x="-26" y="40" width="20" height="60" rx="10" fill="#3b2f7a" />
        <rect x="6" y="40" width="20" height="60" rx="10" fill="#3b2f7a" />
        <rect x="-34" y="-10" width="68" height="70" rx="20" fill="#ff6f91" />
        <circle cx="0" cy="-40" r="34" fill="#ffd7ba" />
        <path d="M-34 -46 C-20 -80 30 -78 36 -40 C20 -52 -10 -30 -34 -46Z" fill="#4a2f6b" />
        <circle cx="-10" cy="-38" r="4" fill="#2d2760" />
        <circle cx="10" cy="-38" r="4" fill="#2d2760" />
        <path d="M-8 -24 Q0 -16 8 -24" stroke="#2d2760" strokeWidth="3" fill="none" />
        <rect x="-62" y="6" width="30" height="14" rx="7" fill="#ffd7ba" />
        <rect x="32" y="6" width="30" height="14" rx="7" fill="#ffd7ba" />
        {/* flashlight */}
        <path d="M60 10 L150 -30 L170 -10 L70 34 Z" fill="#fff59a" opacity=".35" />
        <rect x="50" y="6" width="26" height="14" rx="4" fill="#ffd166" />
      </g>

      {/* hotspots */}
      {room.hotspots.map((h) => {
        const done = found.has(h.id);
        const active = pulse === h.id;
        return (
          <g key={h.id} transform={`translate(${h.x * 10} ${h.y * 6.2})`} role="button" tabIndex={0} aria-label={h.label} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onFind(h); } }} onClick={() => onFind(h)} style={{ cursor: "pointer" }}>
            <circle r={done ? 26 : 30} fill={done ? "#19b879" : "#ff4e77"} opacity={done ? 0.9 : 0.95} stroke="#fff" strokeWidth="4" />
            {!done && <circle r={38} fill="none" stroke="#fff59a" strokeWidth="3" opacity={active ? 1 : 0.6}><animate attributeName="r" values="34;42;34" dur="1.6s" repeatCount="indefinite"/></circle>}
            <text x="0" y="8" textAnchor="middle" fontSize="26">{done ? "✅" : h.icon}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function OfficeSweepGame({ game }: Readonly<{ game: ArcadeGame }>) {
  const [roomIndex, setRoomIndex] = useState(0);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<Hotspot | null>(null);
  const [score, setScore] = useState(0);
  const [pulse, setPulse] = useState<string | null>(null);
  const room = ROOMS[roomIndex]!;
  const total = useMemo(() => ROOMS.reduce((n, r) => n + r.hotspots.length, 0), []);
  const done = found.size >= total;

  useEffect(() => { if (selected) setPulse(selected.id); }, [selected]);
  useEffect(() => {
    if (!done) return;
    const prev: ProgressSnapshot = readProgress();
    const badges = new Set(prev.badges);
    badges.add(game.badge);
    saveProgress({
      xp: prev.xp + score + 200,
      lessonsCompleted: prev.lessonsCompleted + 2,
      accuracy: Math.round((prev.accuracy + 100) / 2),
      badges: [...badges],
      scores: { ...prev.scores, [game.slug]: Math.max(prev.scores[game.slug] ?? 0, 100) }
    });
  }, [done, game.badge, game.slug, score]);

  function onFind(h: Hotspot) {
    if (found.has(h.id)) { setSelected(h); return; }
    const next = new Set(found);
    next.add(h.id);
    setFound(next);
    setSelected(h);
    setScore((s) => s + 100);
    gameSounds.playCorrect();
  }

  const roomDone = room.hotspots.every((h) => found.has(h.id));

  return (
    <main className="console-shell mission-shell">

      <div className="section-head" style={{ marginTop: 22 }}>
        <div>
          <div className="eyebrow"><span className="eyebrow-rule" /> {game.genre} · {game.time} · {game.difficulty}</div>
          <h1 style={{ margin: "8px 0 6px", font: "900 clamp(32px, 4vw, 48px)/1.05 var(--display)", letterSpacing: "-1.5px" }}>{game.title}</h1>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>{game.tagline}</p>
        </div>
        <Link className="hero-button secondary" href="/#games-heading">← Game library</Link>
      </div>

      <div className="mission-board">
        <div className="mission-hud">
          <span className="hud-pill">FOUND <b>{found.size}/{total}</b></span>
          <span className="hud-pill combo">SCORE <b>{score}</b></span>
          <div className="hud-bar" role="progressbar" aria-valuenow={found.size} aria-valuemin={0} aria-valuemax={total}><span style={{ width: `${(found.size / total) * 100}%` }} /></div>
          <span className="hud-pill hearts">{room.name}</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(0,.9fr)", gap: 18, alignItems: "start" }}>
          <div>
            <div style={{ position: "relative", borderRadius: 20, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.3)", border: "3px solid var(--line)" }}>
              <Scene room={room} found={found} onFind={onFind} pulse={pulse} />
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
              {ROOMS.map((r, i) => (
                <button key={r.name} type="button" className={`mission-tab ${i === roomIndex ? "active" : ""}`} onClick={() => {setSelected(null);setRoomIndex(i);}} style={{ transition: "all 0.3s ease", transform: i === roomIndex ? "scale(1.05)" : "scale(1)" }}>
                  {i + 1}. {r.name.split("·")[1]?.trim()}
                </button>
              ))}
              {roomDone && roomIndex < ROOMS.length - 1 && <button type="button" className="hero-button" onClick={() => {setSelected(null);setRoomIndex(roomIndex + 1);}} style={{ animation: "pulse 2s infinite" }}>NEXT FLOOR →</button>}
            </div>
          </div>

          <div className="mission-question">
            <div style={{ background: "linear-gradient(135deg, var(--violet-soft), var(--pink-soft))", padding: 16, borderRadius: 16, border: "2px solid var(--line)", marginBottom: 14 }}>
              <div className="eyebrow" style={{ marginBottom: 8 }}><span className="eyebrow-rule" /> {room.hint}</div>
              <h2 style={{ margin: "8px 0 0", fontSize: 20, fontWeight: 900 }}>🕵️ Tap the glowing risks</h2>
            </div>

            <p className="mission-brief" style={{ marginBottom: 14, color: "var(--muted)", lineHeight: 1.6 }}>Find every security mistake in this room. Each one teaches a real habit (physical + cyber).</p>

            <div style={{ display: "grid", gap: 10, marginBottom: 14 }}>
              {room.hotspots.map((h) => {
                const isDone = found.has(h.id);
                return (
                  <button
                    key={h.id}
                    type="button"
                    className={`choice-button ${isDone ? "correct" : ""}`}
                    onClick={() => setSelected(h)}
                    style={{
                      transition: "all 0.3s ease",
                      transform: isDone ? "scale(0.98)" : "scale(1)",
                      opacity: isDone ? 0.7 : 1,
                      background: isDone ? "var(--success-soft)" : "white",
                      border: isDone ? "2px solid var(--success)" : "2px solid var(--line)"
                    }}
                  >
                    <span className="choice-key" style={{ fontSize: 18 }}>{isDone ? "✓" : h.icon}</span>
                    <span style={{ flex: 1 }}>{isDone ? <s>{h.label}</s> : "???"} <span style={{ color: "var(--muted)", fontWeight: 700 }}>· {h.lesson}</span></span>
                    {isDone && <span style={{ color: "var(--success)", fontWeight: 900 }}>+100</span>}
                  </button>
                );
              })}
            </div>

            {selected && (
              <div
                className="mission-feedback"
                role="status"
                style={{
                  marginTop: 14,
                  padding: 14,
                  borderRadius: 12,
                  border: `2px solid ${found.has(selected.id) ? "var(--success)" : "var(--warning)"}`,
                  background: found.has(selected.id) ? "var(--success-soft)" : "var(--warning-soft)",
                  animation: "slideIn 0.3s ease"
                }}
              >
                <strong>{found.has(selected.id) ? "✅ FIXED:" : "⚠️ RISK:"} {selected.label}</strong>
                <div style={{ marginTop: 6, fontSize: 13, color: "var(--muted)", lineHeight: 1.5 }}><b>Why it matters:</b> {selected.why}</div>
                <div style={{ marginTop: 6, fontSize: 13, color: "var(--muted)", lineHeight: 1.5 }}><b>Safe move:</b> {selected.fix}</div>
              </div>
            )}

            {done && (
              <div
                className="mission-feedback"
                style={{
                  marginTop: 14,
                  padding: 16,
                  borderRadius: 12,
                  background: "linear-gradient(135deg, var(--success-soft), var(--teal-soft))",
                  border: "3px solid var(--success)",
                  animation: "slideIn 0.4s ease, glow 1.5s ease-in-out infinite"
                }}
              >
                <strong style={{ fontSize: 16 }}>🏆 BUILDING SECURED!</strong>
                <p style={{ margin: "8px 0 0", color: "var(--dark)", lineHeight: 1.6 }}>You fixed every issue. +200 bonus XP earned. That’s real security hygiene — digital and physical.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.3); }
          50% { box-shadow: 0 0 0 8px rgba(76, 175, 80, 0); }
        }
      `}</style>

      {done && <CertificateClaim score={100} flawless badges={[game.badge, "SECURITY HYGIENE"]} program="Cyber Arcade — After-Hours Sweep" compact />}
      <footer className="app-footer"><span>CYBER ARCADE · AFTER-HOURS SWEEP</span><span>ALL SCENARIOS ARE SIMULATED <span className="footer-check">✓</span></span></footer>
    </main>
  );
}
