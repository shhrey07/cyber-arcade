"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import {
  GameController,
  BookOpenText,
  ChartBar,
  User,
  Lightning,
  GithubLogo,
  List,
  X,
} from "@phosphor-icons/react";
import { useProgress } from "./progress";

export const repo = "https://github.com/shhrey07/cyber-arcade";

export function ArcadeNav() {
  const profile = usePathname() === "/progress";
  const [open, setOpen] = useState(false);
  const { xp } = useProgress();
  return (
    <header className="ca-nav">
      <div className="ca-width">
        <Link className="ca-brand" href="/" aria-label="Cyber Arcade home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img width="42" height="42" src="/icons/cyber-arcade-mark.svg" alt="" />
          <span>
            Cyber<span>Arcade</span>
          </span>
        </Link>
        <nav id="ca-links" aria-label="Main" data-open={open} onClick={() => setOpen(false)}>
          <Link href="/#games-heading" aria-current={profile ? undefined : "page"}>
            <GameController weight="fill" />
            Arcade
          </Link>
          <Link href="/field-manual" prefetch={false}>
            <BookOpenText />
            Field Manual
          </Link>
          <Link href="/benchmark" prefetch={false}>
            <ChartBar />
            Benchmark
          </Link>
          <Link href="/progress" aria-current={profile ? "page" : undefined}>
            <User />
            Profile
          </Link>
        </nav>
        <div className="ca-tools">
          <Link href="/progress" className="ca-xp">
            <Lightning weight="fill" />
            {xp.toLocaleString("en-US")} XP
          </Link>
          <a
            className="ca-git"
            href={repo}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Star on GitHub"
          >
            <GithubLogo weight="fill" />
            <span>Star on GitHub</span>
          </a>
          <button
            className="ca-menu"
            aria-label="Toggle menu"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="ca-links"
          >
            {open ? <X /> : <List />}
          </button>
        </div>
      </div>
    </header>
  );
}
