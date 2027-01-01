"use client";

import { useState } from "react";
import { usePuterAuth } from "@/components/puter-auth-provider";

export type CertificateClaimProps = Readonly<{
  score: number;
  flawless?: boolean;
  program?: string;
  badges?: string[];
  compact?: boolean;
}>;

const CLEARANCE_FOR_SCORE = (score: number): "ANALYST" | "SECURITY_ENGINEER" | "INCIDENT_RESPONDER" | "RED_TEAM" | "CISO" => {
  if (score >= 90) return "CISO";
  if (score >= 75) return "RED_TEAM";
  if (score >= 60) return "INCIDENT_RESPONDER";
  if (score >= 40) return "SECURITY_ENGINEER";
  return "ANALYST";
};

function readMissionProgress(): { lessonsCompleted: number; accuracy: number; badges: string[] } {
  try {
    const raw = window.localStorage.getItem("cyber-arcade.progress.v1");
    if (!raw) return { lessonsCompleted: 0, accuracy: 0, badges: [] };
    const parsed = JSON.parse(raw) as { lessonsCompleted?: number; accuracy?: number; badges?: string[] };
    return {
      lessonsCompleted: Number(parsed.lessonsCompleted ?? 0),
      accuracy: Number(parsed.accuracy ?? 0),
      badges: Array.isArray(parsed.badges) ? parsed.badges.filter((b): b is string => typeof b === "string") : []
    };
  } catch {
    return { lessonsCompleted: 0, accuracy: 0, badges: [] };
  }
}

export function CertificateClaim({ score, flawless = false, program = "Agent Heist — AI Trust Lab", badges = [], compact = false }: CertificateClaimProps) {
  void program;
  const { user, signedIn, signIn } = usePuterAuth();
  const [busy, setBusy] = useState(false);
  const [certificateId, setCertificateId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function claim(): Promise<void> {
    setBusy(true);
    setError(null);
    try {
      const progress = readMissionProgress();
      const earnedBadges = Array.from(new Set([...badges, ...progress.badges, ...(flawless ? ["FLAWLESS RUN"] : []), ...(score >= 80 ? ["SHIELD MASTER"] : [])]));
      const response = await fetch("/api/certificates", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          playerName: (user?.username || "ARCADE AGENT").slice(0, 80),
          finalScore: Math.max(0, Math.min(100, Math.round(score))),
          clearanceLevel: CLEARANCE_FOR_SCORE(score),
          campaigns: [
            { id: "agent-heist", name: "Agent Heist: Prompt-Injection Defense", completed: score >= 60, score: Math.round(score) },
            { id: "security-fundamentals", name: "Cybersecurity Fundamentals", completed: progress.lessonsCompleted >= 3, score: Math.round(progress.accuracy || score) },
            { id: "arcade-missions", name: "Arcade Defense Missions", completed: progress.lessonsCompleted >= 1, score: Math.round(progress.accuracy || score) }
          ],
          skillMastery: {
            "Phishing Defense": Math.round(progress.accuracy || Math.min(100, score + 10)),
            "Prompt Injection": Math.round(score),
            "Safe Coding": Math.round(Math.min(100, score + 5)),
            "Incident Response": Math.round(progress.accuracy || Math.min(100, score + 8))
          },
          badges: earnedBadges,
          flawlessRun: flawless
        })
      });
      if (!response.ok) throw new Error("Certificate could not be generated. Try again.");
      const id = response.headers.get("X-Certificate-ID");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `cyber-arcade-certificate-${id ?? "agent"}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setCertificateId(id);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Certificate generation failed.");
    } finally {
      setBusy(false);
    }
  }

  if (compact) {
    return (
      <div>
        <button type="button" className="hero-button teal" onClick={() => void claim()} disabled={busy}>
          <span aria-hidden="true">🏅</span> {busy ? "MINTING…" : signedIn ? `CLAIM CERTIFICATE FOR ${user?.username}` : "CLAIM CERTIFICATE"}
        </button>
        {error && <p style={{ color: "#a02043", fontSize: 12, marginTop: 8 }}>{error}</p>}
        {certificateId && <p style={{ color: "#0d6b4a", fontSize: 12, marginTop: 8 }}>Downloaded! Verify it at <a href={`/verify/${certificateId}`}>/verify/{certificateId}</a></p>}
      </div>
    );
  }

  return (
    <section className="claim-banner" aria-label="Claim your Cyber Arcade certificate">
      <div>
        <strong>🏅 Mission complete — claim your Cyber Arcade certificate</strong>
        <p>{signedIn ? `Issued to ${user?.username} and publicly verifiable.` : "Sign in with Puter to put your name on an official, verifiable Cyber Arcade certificate."}</p>
        {error && <p style={{ color: "#ffc4d2", marginTop: 6 }}>{error}</p>}
        {certificateId && <p style={{ color: "#8ff5df", marginTop: 6 }}>Certificate {certificateId} downloaded · <a style={{ color: "#8ff5df" }} href={`/verify/${certificateId}`}>Verify online →</a></p>}
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {!signedIn && <button type="button" className="hero-button secondary" onClick={() => void signIn()}>⚡ SIGN IN WITH PUTER</button>}
        <button type="button" className="hero-button teal" onClick={() => void claim()} disabled={busy}>
          <span aria-hidden="true">🏅</span> {busy ? "MINTING…" : "CLAIM CERTIFICATE"}
        </button>
      </div>
    </section>
  );
}
