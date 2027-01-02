import { ArcadeHub } from "@/components/arcade/arcade-hub";
import { ARCADE_GAMES } from "@/lib/arcade/games";
import { codingGames, specialties, type Entry } from "@/lib/arcade/catalog";

export const metadata = { robots: { index: true, follow: true } };

export default function Home() {
  const entries: Entry[] = [
    ...codingGames.map((game) => ({ ...game, href: "/play/" + game.slug })),
    ...ARCADE_GAMES.map((game) => ({
      slug: game.slug,
      title: game.title,
      topic: game.slug === "code-vault" || game.slug === "appsec-arena" ? "Coding" : "Security",
      time: game.time.toLowerCase(),
      skill: specialties[game.slug] ?? game.genre,
      difficulty: game.difficulty[0] + game.difficulty.slice(1).toLowerCase(),
      href: game.slug === "agent-heist" ? "/agent-heist" : "/games/" + game.slug,
    })).sort((a, b) => Number(b.slug === "phish-detective") - Number(a.slug === "phish-detective")),
  ];
  return <ArcadeHub entries={entries} />;
}
