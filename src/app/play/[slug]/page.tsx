import { notFound } from "next/navigation";
import { codingGames } from "@/lib/arcade/catalog";
import { CodingRoom } from "@/components/arcade/coding-room";

export function generateStaticParams() {
  return codingGames.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = codingGames.find((entry) => entry.slug === slug);
  return {
    title: game && game.title + " | Cyber Arcade",
    description: game?.skill,
    robots: { index: !!game, follow: true },
  };
}

export default async function Play({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = codingGames.find((entry) => entry.slug === slug);
  if (!game) notFound();
  return <CodingRoom key={game.slug} game={game} />;
}
