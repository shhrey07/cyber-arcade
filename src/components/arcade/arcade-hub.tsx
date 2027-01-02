"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Play,
  Shuffle,
  MagnifyingGlass,
  Clock,
  ArrowUpRight,
  GameController,
  CheckCircle,
  CaretDown,
  Code,
  ShieldCheck,
  SquaresFour,
  Brain,
} from "@phosphor-icons/react";
import { type Entry } from "@/lib/arcade/catalog";
import { ArcadeNav, repo } from "./nav";
import { useProgress } from "./progress";

const categories = [
  { title: "All games", Icon: SquaresFour },
  { title: "Coding", Icon: Code },
  { title: "Logic", Icon: Brain },
  { title: "Security", Icon: ShieldCheck },
];

export function ArcadeHub({ entries }: { entries: Entry[] }) {
  const router = useRouter();
  const progress = useProgress();
  const [filter, setFilter] = useState("All games");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  useEffect(() => {
    if (location.hash === "#agent-heist") router.replace("/agent-heist");
  }, [router]);
  const shown = entries.filter((game) => {
    const category =
      filter === "All games" ||
      game.topic === filter ||
      (filter === "Coding" && game.topic !== "Security");
    return (
      category &&
      (!level || game.difficulty === level) &&
      [game.title, game.skill, game.topic].join(" ").toLowerCase().includes(query.trim().toLowerCase())
    );
  });
  const resume = entries.find(
    (entry) =>
      entry.href.startsWith("/play/") &&
      progress.scores[entry.slug] > 0 &&
      progress.scores[entry.slug] < 100,
  );
  return (
    <div className="ca">
      <ArcadeNav />
      <main className="ca-width">
        <section className="ca-hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/art/rooftop.webp" alt="" fetchPriority="high" width="2172" height="724" />
          <div className="ca-copy">
            <h1>
              Play games.
              <br />
              <span>Learn to code.</span>
            </h1>
            <p>
              Build coding and cybersecurity skills through short, hands-on games. Free to play, no
              sign-up.
            </p>
            <div className="ca-actions">
              <Link className="ca-btn primary" href={(resume || entries[0]).href}>
                <Play weight="fill" />
                {resume ? "Continue" : "Start playing"}
              </Link>
              <button
                className="ca-btn"
                onClick={() => router.push(entries[Math.floor(Math.random() * entries.length)].href)}
              >
                <Shuffle weight="bold" />
                Random game
              </button>
            </div>
          </div>
        </section>
        <section aria-labelledby="games-heading" className="ca-library">
          <div className="ca-heading">
            <h2 id="games-heading">
              <GameController weight="duotone" />
              Game library <span aria-live="polite">{shown.length}</span>
            </h2>
            <div className="ca-filters">
              <label>
                <MagnifyingGlass />
                <input
                  aria-label="Search games"
                  type="search"
                  placeholder="Search games..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <label>
                <select aria-label="Difficulty" value={level} onChange={(e) => setLevel(e.target.value)}>
                  <option value="">All levels</option>
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
                <CaretDown />
              </label>
            </div>
          </div>
          <div className="ca-tabs" role="group" aria-label="Filter by subject">
            {categories.map(({ title, Icon }) => (
              <button key={title} aria-pressed={filter === title} onClick={() => setFilter(title)}>
                <Icon weight="bold" />
                {title}
              </button>
            ))}
          </div>
          <div className="ca-grid">
            {shown.map(({ slug, href, skill, title, difficulty, time }, i) => (
              <Link key={slug} className="ca-card" href={href} prefetch={false}>
                <div className="ca-art">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt=""
                    src={`/assets/art/${slug}.webp`}
                    loading={i < 4 ? "eager" : "lazy"}
                    width="640"
                    height="360"
                  />
                  <span className="ca-hover">
                    <Play weight="fill" />
                  </span>
                </div>
                <div className="ca-detail">
                  <h3>
                    {title}
                    {progress.scores[slug] === 100 && (
                      <CheckCircle weight="fill" aria-label="Completed" />
                    )}
                  </h3>
                  <p>{skill}</p>
                  <div>
                    <span className={difficulty}>
                      <i />
                      <i />
                      <i />
                      {difficulty}
                    </span>
                    <span>
                      <Clock />
                      {time}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {!shown.length && (
            <div className="ca-empty">
              <p>No games match those filters.</p>
              <button
                className="ca-btn"
                onClick={() => {
                  setLevel("");
                  setQuery("");
                  setFilter("All games");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>
        <footer className="ca-footer">
          <span>Cyber Arcade · Open source under MIT</span>
          <Link href="/progress">My progress</Link>
          <a href={repo + "/issues"}>
            Report an issue <ArrowUpRight />
          </a>
          <a href={repo + "/blob/master/CONTRIBUTING.md"}>
            Contribute <ArrowUpRight />
          </a>
        </footer>
      </main>
    </div>
  );
}
