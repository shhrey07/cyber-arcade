import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ARCADE_GAMES, getGame } from "@/lib/arcade/games";
import { MissionPlayer } from "@/components/arcade/mission-player";
import { OfficeSweepGame } from "@/components/arcade/office-sweep-game";
import { CodeVaultGame } from "@/components/arcade/code-vault-game";
import { BastionDefenseGame } from "@/components/arcade/bastion-defense-game";
import { SignalSnipGame } from "@/components/arcade/signal-snip-game";

export function generateStaticParams() {
  return ARCADE_GAMES.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);
  return {
    title: game ? `${game.title} — Cyber Arcade` : "Game — Cyber Arcade",
    description: game?.description
  };
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  if (game.kind === "office-sweep") return <OfficeSweepGame game={game} />;
  if (game.kind === "code-vault") return <CodeVaultGame game={game} />;
  if (game.kind === "bastion-defense") return <BastionDefenseGame game={game} />;
  if (game.kind === "signal-snip") return <SignalSnipGame game={game} />;
  return <MissionPlayer game={game} />;
}
