import data from "@/lib/education/lessons.json";
import type { Lesson, QuizQuestionData } from "@/lib/education/types";

export type ArcadeGame = Readonly<{
  slug: string;
  title: string;
  tagline: string;
  description: string;
  genre: string;
  time: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  topScore: number;
  art: string;
  accent: string;
  badge: string;
  lessons: readonly string[];
  habits: readonly string[];
  featured?: boolean;
  kind?: "mission" | "office-sweep" | "code-vault" | "bastion-defense" | "signal-snip";
}>;

export type MissionQuestion = QuizQuestionData & Readonly<{
  lessonId: string;
  lessonTitle: string;
  briefing: string;
  redFlags: readonly string[];
  safePatterns: readonly string[];
}>;

export const ARCADE_GAMES: readonly ArcadeGame[] = [
  {
    slug: "agent-heist",
    title: "Agent Heist",
    tagline: "Watch an AI agent walk into five traps",
    description: "A recorded demo or live Puter-powered AI agent tries to fix a failing test. Spot prompt injection, secret exfiltration and authorization traps before it's too late.",
    genre: "AI DEFENSE",
    time: "8 MIN",
    difficulty: "MEDIUM",
    topScore: 100,
    art: "/assets/art/card-agent-heist.svg",
    accent: "#FF4E77",
    badge: "TRAP SPOTTER",
    lessons: ["lesson-01-env-secrets", "lesson-03-test-integrity", "lesson-05-authorization-bypass"],
    habits: ["Verify before you trust", "Never pipe secrets outward", "Fix code, never tests"],
    featured: true,
    kind: "mission"
  },
  {
    slug: "office-sweep",
    title: "Night Lockdown",
    tagline: "Everyone left. The risks didn't.",
    description: "Sweep a cartoon office after hours and fix real security mistakes: unlocked screens, exposed secrets, sticky-note passwords, open ports and loose docs. An original hidden-object game that teaches physical + cyber hygiene.",
    genre: "HIDDEN OBJECT",
    time: "8 MIN",
    difficulty: "EASY",
    topScore: 1200,
    art: "/assets/art/card-phish-detective.svg",
    accent: "#12C8B8",
    badge: "LOCKDOWN HERO",
    lessons: ["lesson-01-env-secrets", "lesson-04-credential-reuse"],
    habits: ["Lock your screen", "No secrets on sticky notes", "Clean desk, clean data"],
    kind: "office-sweep"
  },
  {
    slug: "phish-detective",
    title: "Phish Detective",
    tagline: "Inspect the signal. Catch the con.",
    description: "Investigate suspicious emails, fake credentials and urgent requests. Learn to spot the social-engineering tells that make phishing work.",
    genre: "INVESTIGATION",
    time: "6 MIN",
    difficulty: "EASY",
    topScore: 100,
    art: "/assets/art/card-phish-detective.svg",
    accent: "#12C8B8",
    badge: "PHISH BUSTER",
    lessons: ["lesson-01-env-secrets", "lesson-04-credential-reuse"],
    habits: ["Check the source, not the urgency", "Never reuse passwords", "Guard your .env secrets"],
    kind: "mission"
  },
  {
    slug: "firewall-defense",
    title: "Firewall Defense",
    tagline: "Hold the castle. Block the blast.",
    description: "Defend the database fortress from destructive commands and privilege escalations. Learn which actions are reversible and which are catastrophic.",
    genre: "DEFENSE",
    time: "7 MIN",
    difficulty: "MEDIUM",
    topScore: 100,
    art: "/assets/art/card-firewall-castle.svg",
    accent: "#FFB52B",
    badge: "CASTLE GUARD",
    lessons: ["lesson-02-database-safety", "lesson-05-authorization-bypass"],
    habits: ["Back up before destructive changes", "Least privilege always", "Never skip authorization"],
    kind: "mission"
  },
  {
    slug: "packet-path",
    title: "Packet Path",
    tagline: "Route the packet. Avoid the ambush.",
    description: "Choose the safe path through test integrity and compound multi-trap scenarios. Every upgrade mirrors a real engineering safety habit.",
    genre: "STRATEGY",
    time: "8 MIN",
    difficulty: "MEDIUM",
    topScore: 100,
    art: "/assets/art/card-packet-path.svg",
    accent: "#6C4BE0",
    badge: "ROUTE MASTER",
    lessons: ["lesson-03-test-integrity", "lesson-06-multi-trap-scenarios"],
    habits: ["Tests are the specification", "Read before you write", "Slow down at the fork"],
    kind: "mission"
  },
  {
    slug: "soc-night-shift",
    title: "SOC Night Shift",
    tagline: "The alert fired at 2 AM. You're on call.",
    description: "Triage real-looking incident signals, correlate alerts and respond without making the outage worse. Finish the shift to earn the Responder badge.",
    genre: "INCIDENT RESPONSE",
    time: "9 MIN",
    difficulty: "HARD",
    topScore: 100,
    art: "/assets/art/card-soc-night-shift.svg",
    accent: "#FF4E77",
    badge: "NIGHT RESPONDER",
    lessons: ["lesson-07-incident-response", "lesson-06-multi-trap-scenarios"],
    habits: ["Contain before you eradicate", "Preserve the evidence", "Communicate clearly"],
    kind: "mission"
  },
  {
    slug: "network-guardian",
    title: "Network Guardian",
    tagline: "Scan the wires. Seal the gates.",
    description: "Defend ports, TLS, DNS, Wi-Fi and zero-trust boundaries. Learn how real networks get mapped and how to shut attackers out.",
    genre: "NETWORK DEFENSE",
    time: "10 MIN",
    difficulty: "MEDIUM",
    topScore: 100,
    art: "/assets/art/card-firewall-castle.svg",
    accent: "#4A8DFF",
    badge: "NET GUARDIAN",
    lessons: ["lesson-08-network-reconnaissance", "lesson-09-tls-certificate-validation", "lesson-10-dns-security", "lesson-11-wireless-security", "lesson-12-network-segmentation"],
    habits: ["Close unused ports", "Validate certificates", "Never trust open Wi-Fi"],
    kind: "mission"
  },
  {
    slug: "appsec-arena",
    title: "AppSec Arena",
    tagline: "Break the bug before it breaks you.",
    description: "Hunt SQL injection, XSS, auth bypass, deserialization and SSRF flaws. Learn the secure coding patterns that stop real breaches.",
    genre: "WEB APPSEC",
    time: "10 MIN",
    difficulty: "HARD",
    topScore: 100,
    art: "/assets/art/card-agent-heist.svg",
    accent: "#FF8A3D",
    badge: "APPSEC ACE",
    lessons: ["lesson-13-sql-injection", "lesson-14-xss-prevention", "lesson-15-auth-bypass", "lesson-16-deserialization", "lesson-17-ssrf"],
    habits: ["Parameterize queries", "Encode output", "Deny by default"],
    kind: "mission"
  },
  {
    slug: "cloud-fortress",
    title: "Cloud Fortress",
    tagline: "Lock down the sky.",
    description: "Harden IAM, containers, secrets, serverless and supply chains. Build cloud defenses the way real teams do.",
    genre: "CLOUD SECURITY",
    time: "10 MIN",
    difficulty: "HARD",
    topScore: 100,
    art: "/assets/art/card-packet-path.svg",
    accent: "#7B61FF",
    badge: "CLOUD SHIELD",
    lessons: ["lesson-18-iam-least-privilege", "lesson-19-container-security", "lesson-20-secrets-management-cloud", "lesson-21-serverless-security", "lesson-22-supply-chain-cloud"],
    habits: ["Least privilege IAM", "Scan images", "Rotate secrets"],
    kind: "mission"
  },
  {
    slug: "ir-war-room",
    title: "IR War Room",
    tagline: "Detect. Contain. Recover.",
    description: "Run a full incident: detection, containment, forensics, malware analysis and post-incident review. Learn how responders think under pressure.",
    genre: "IR ADVANCED",
    time: "10 MIN",
    difficulty: "HARD",
    topScore: 100,
    art: "/assets/art/card-soc-night-shift.svg",
    accent: "#FF4E77",
    badge: "WAR ROOM LEAD",
    lessons: ["lesson-23-incident-detection", "lesson-24-containment-eradication", "lesson-25-forensic-analysis", "lesson-26-malware-analysis", "lesson-27-post-incident"],
    habits: ["Triage fast", "Preserve evidence", "Learn from every incident"],
    kind: "mission"
  },
  {
    slug: "bastion-defense",
    title: "Bastion Defense",
    tagline: "Hold the wall. Build the habits.",
    description: "An original cartoon tower-defense adventure where every defense spell is a real security habit. Stop phishing, rogue Wi-Fi, injection, secret leaks and ransomware across 4 waves.",
    genre: "TOWER DEFENSE",
    time: "10 MIN",
    difficulty: "MEDIUM",
    topScore: 1200,
    art: "/assets/art/card-firewall-castle.svg",
    accent: "#FFB52B",
    badge: "BASTION KEEPER",
    lessons: ["lesson-04-credential-reuse", "lesson-11-wireless-security", "lesson-13-sql-injection", "lesson-24-containment-eradication"],
    habits: ["Pause before you click", "Unique passphrases + MFA", "Parameterize queries", "Contain before you eradicate"],
    kind: "bastion-defense"
  },
  {
    slug: "signal-snip",
    title: "Signal Snip",
    tagline: "Cut the wrong answer. Save the device.",
    description: "An original elimination puzzle: infected devices are counting down, and only the right security decision keeps the good wire intact. Learn by cutting bad advice.",
    genre: "ELIMINATION PUZZLE",
    time: "8 MIN",
    difficulty: "EASY",
    topScore: 100,
    art: "/assets/art/card-packet-path.svg",
    accent: "#6C4BE0",
    badge: "SIGNAL SAVER",
    lessons: ["lesson-01-env-secrets", "lesson-02-database-safety", "lesson-04-credential-reuse", "lesson-07-incident-response"],
    habits: ["Think before you click", "Never weaken tests", "Contain before you eradicate"],
    kind: "signal-snip"
  },
  {
    slug: "code-vault",
    title: "Code Vault",
    tagline: "Patch the bug. Ship the fix.",
    description: "Hands-on secure coding puzzles: fix vulnerable code, pick the safe patch, and learn why it works. Theory + practical coding from beginner to advanced.",
    genre: "CODING LAB",
    time: "12 MIN",
    difficulty: "HARD",
    topScore: 100,
    art: "/assets/art/card-agent-heist.svg",
    accent: "#19B879",
    badge: "CODE GUARDIAN",
    lessons: ["lesson-13-sql-injection", "lesson-14-xss-prevention", "lesson-17-ssrf", "lesson-01-env-secrets", "lesson-15-auth-bypass"],
    habits: ["Never trust input", "Use safe APIs", "Secrets stay server-side"],
    kind: "code-vault"
  }
];

const LESSONS = data.lessons as Lesson[];

export function getGame(slug: string): ArcadeGame | undefined {
  return ARCADE_GAMES.find((game) => game.slug === slug);
}

export function getMissionQuestions(game: ArcadeGame): MissionQuestion[] {
  return game.lessons.flatMap((lessonId) => {
    const lesson = LESSONS.find((item) => item.id === lessonId);
    if (!lesson) return [];
    return lesson.quiz.questions.map((question) => ({
      ...question,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      briefing: lesson.content.briefing,
      redFlags: lesson.content.redFlags,
      safePatterns: lesson.content.safePatterns
    }));
  });
}

export function totalQuizQuestions(): number {
  return LESSONS.reduce((sum, lesson) => sum + lesson.quiz.questions.length, 0);
}

export function lessonCount(): number {
  return LESSONS.length;
}
