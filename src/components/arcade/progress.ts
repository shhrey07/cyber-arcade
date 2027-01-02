"use client";

import { useEffect, useState } from "react";

export type ProgressSnapshot = Readonly<{
  xp: number;
  lessonsCompleted: number;
  accuracy: number;
  badges: string[];
  scores: Record<string, number>;
}>;

export const EMPTY_PROGRESS: ProgressSnapshot = {
  xp: 0,
  lessonsCompleted: 0,
  accuracy: 0,
  badges: [],
  scores: {},
};

export function readProgress(): ProgressSnapshot {
  if (session) return session;
  try {
    const raw = window.localStorage.getItem("cyber-arcade.progress.v1");
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressSnapshot>;
    return {
      xp: Number(parsed.xp ?? 0),
      lessonsCompleted: Number(parsed.lessonsCompleted ?? 0),
      accuracy: Number(parsed.accuracy ?? 0),
      badges: Array.isArray(parsed.badges)
        ? parsed.badges.filter((b): b is string => typeof b === "string")
        : [],
      scores: parsed.scores && typeof parsed.scores === "object" ? parsed.scores : {},
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(next: ProgressSnapshot): void {
  try {
    window.localStorage.setItem("cyber-arcade.progress.v1", JSON.stringify(next));
  } catch {
    // Storage can be disabled. Keep the current session playable.
    session = next;
  }
  window.dispatchEvent(new CustomEvent("cyber-arcade:progress", { detail: next }));
}

let session: ProgressSnapshot | undefined;

export function useProgress() {
  const [progress, setProgress] = useState(EMPTY_PROGRESS);
  useEffect(() => {
    const update = () => setProgress(readProgress());
    update();
    window.addEventListener("cyber-arcade:progress", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("cyber-arcade:progress", update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return progress;
}

export function awardStage(slug: string, stage: number, total: number, badge: string) {
  const previous = readProgress();
  const percent = Math.round((100 * stage) / total);
  if ((previous.scores[slug] || 0) >= percent) return 0;
  const xp = stage === total ? 100 : 50;
  saveProgress({
    ...previous,
    xp: previous.xp + xp,
    badges: stage === total ? [...new Set([...previous.badges, badge])] : previous.badges,
    scores: { ...previous.scores, [slug]: percent },
  });
  return xp;
}
