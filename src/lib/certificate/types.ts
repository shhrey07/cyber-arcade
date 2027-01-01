import { z } from "zod";

export const CertificateSchema = z.object({
  id: z.string().regex(/^AH-\d{4}-\w{8}-\w{4}$/),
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

export type Certificate = z.infer<typeof CertificateSchema>;

export const PlayerProfileSchema = z.object({
  playerName: z.string().min(1).max(80),
  xp: z.number().int().default(0),
  clearanceLevel: z.enum(["ANALYST", "SECURITY_ENGINEER", "INCIDENT_RESPONDER", "RED_TEAM", "CISO"]).default("ANALYST"),
  campaignProgress: z.record(z.string(), z.object({
    completedLevels: z.array(z.number().int()),
    currentLevel: z.number().int().default(1),
    masteryScores: z.record(z.string(), z.number().int().min(0).max(100))
  })),
  totalTrapsDodged: z.number().int().default(0),
  totalTrapsTriggered: z.number().int().default(0),
  fastestIRResponse: z.number().int().default(0),
  reviewAccuracy: z.number().int().default(0),
  fieldManualNotes: z.array(z.object({
    lessonId: z.string(),
    title: z.string(),
    timestamp: z.string().datetime(),
    quizScore: z.number().int().min(0).max(100)
  })),
  badges: z.array(z.string()),
  streaks: z.object({
    current: z.number().int().default(0),
    longest: z.number().int().default(0),
    lastActiveDate: z.string().datetime().optional()
  }),
  certificates: z.array(z.string())
});

export type PlayerProfile = z.infer<typeof PlayerProfileSchema>;

export const CertificateVerificationSchema = z.object({
  id: z.string().regex(/^AH-\d{4}-\w{4}-\w{4}$/),
  certificate: CertificateSchema,
  verified: z.boolean(),
  verifiedAt: z.string().datetime()
});

export type CertificateVerification = z.infer<typeof CertificateVerificationSchema>;