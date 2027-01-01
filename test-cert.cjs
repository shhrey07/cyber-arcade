const { z } = require("zod");

const CertificateSchema = z.object({
  id: z.string().regex(/^AH-\d{4}-\w{4}-\w{4}$/),
  playerName: z.string().min(1).max(80),
  completedAt: z.string().datetime(),
  finalScore: z.number().int().min(0).max(100),
  clearanceLevel: z.enum(["ANALYST", "SECURITY_ENGINEER", "INCIDENT_RESPONDER", "RED_TEAM", "CISO"]),
  campaigns: z.array(z.object({
    id: z.string(),
    name: z.string(),
    completed: z.boolean(),
    score: z.number().int().min(0).max(100)
  })),
  skillMastery: z.record(z.string(), z.number().int().min(0).max(100)),
  badges: z.array(z.string()),
  flawlessRun: z.boolean().default(false),
  verificationHash: z.string().length(64)
});

const id = "AH-2027-12345678-ABCD";
const completedAt = new Date().toISOString();
const verificationHash = "a".repeat(64);

const certificate = {
  id,
  playerName: "TEST_AGENT",
  completedAt,
  finalScore: 95,
  clearanceLevel: "RED_TEAM",
  campaigns: [{"id":"campaign-1","name":"Campaign 1","completed":true,"score":100}],
  skillMastery: {"exfiltration":90,"incident_response":85,"social_engineering":80},
  badges: ["TRAP_DODGER"],
  flawlessRun: true,
  verificationHash
};

const result = CertificateSchema.safeParse(certificate);
console.log(JSON.stringify(result, null, 2));
