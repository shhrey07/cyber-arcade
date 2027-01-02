"use client";

import Link from "next/link";

export default function ArcadeError({ reset }: { reset: () => void }) {
  return (
    <main className="ca ca-empty">
      <h1>That page couldn’t load.</h1>
      <button onClick={reset} className="ca-btn primary">
        Try again
      </button>
      <Link href="/#games-heading">Back to the game library</Link>
    </main>
  );
}
