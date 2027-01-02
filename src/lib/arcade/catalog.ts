export const codingGames = [
  {
    slug: "byte-quest",
    title: "Byte Quest",
    topic: "JavaScript",
    skill: "Commands & loops",
    difficulty: "Easy",
    time: "6 min",
    badge: "Loop master",
  },
  {
    slug: "orbit-shift",
    title: "Orbit Shift",
    topic: "Arrays",
    skill: "Array methods",
    difficulty: "Medium",
    time: "8 min",
    badge: "Orbit pilot",
  },
  {
    slug: "castle-logic",
    title: "Castle Logic",
    topic: "Logic",
    skill: "Boolean logic",
    difficulty: "Medium",
    time: "7 min",
    badge: "Gate keeper",
  },
] as const;

export type CodingGame = (typeof codingGames)[number];
export type Entry = {
  slug: string;
  title: string;
  skill: string;
  time: string;
  difficulty: string;
  topic: string;
  href: string;
};

export const specialties: Record<string, string> = {
  "phish-detective": "Phishing awareness",
  "office-sweep": "Physical security",
  "agent-heist": "AI safety",
  "signal-snip": "Threat detection",
  "code-vault": "Secure coding",
  "network-guardian": "Network security",
  "firewall-defense": "Database safety",
  "packet-path": "Data protection",
  "appsec-arena": "Application security",
  "soc-night-shift": "Incident triage",
  "cloud-fortress": "Cloud security",
  "bastion-defense": "Threat response",
  "ir-war-room": "Incident response",
};
