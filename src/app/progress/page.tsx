"use client";

import Link from "next/link";
import { codingGames } from "@/lib/arcade/catalog";
import { useProgress } from "@/components/arcade/progress";
import { ArcadeNav } from "@/components/arcade/nav";
import "@/components/arcade/room.css";

export default function Progress() {
  const { xp, badges, scores } = useProgress();
  return (
    <div className="ca">
      <ArcadeNav />
      <main className="room ca-width">
        <div className="room-title">
          <h1>My progress</h1>
          <span>{xp} XP</span>
        </div>
        <p>Levels, badges and best scores are saved in this browser.</p>
        <div className="badges">
          {badges.map((badge) => (
            <span key={badge}>{badge}</span>
          ))}
        </div>
        <h2>Coding games</h2>
        {codingGames.map((game) => (
          <Link key={game.slug} className="progress-row" href={"/play/" + game.slug}>
            <b>{game.title}</b>
            <strong>{scores[game.slug] || 0}% complete</strong>
          </Link>
        ))}
        <h2>Security missions</h2>
        {Object.entries(scores)
          .filter(([slug]) => !codingGames.some((g) => g.slug === slug))
          .map(([slug, score]) => (
            <Link key={slug} className="progress-row" href={"/games/" + slug}>
              <b className="capitalize">{slug.replaceAll("-", " ")}</b>
              <strong>Best {score}%</strong>
            </Link>
          ))}
        <div className="ca-actions" style={{ marginTop: 24 }}>
          <Link className="ca-btn primary" href="/#games-heading">
            Game library
          </Link>
          <a className="ca-btn" href="/profile">
            Field Manual profile
          </a>
        </div>
      </main>
    </div>
  );
}
