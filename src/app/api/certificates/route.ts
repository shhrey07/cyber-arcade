import { NextResponse } from "next/server";
import { z } from "zod";
import { getRuntime } from "@/lib/server/runtime";
import { CertificateSchema, PlayerProfileSchema, type Certificate, type PlayerProfile } from "@/lib/certificate/types";
import { generateCertificatePNG } from "@/lib/certificate/generator";
import { randomUUID } from "node:crypto";
import { createHash } from "node:crypto";

const CreateCertificateSchema = z.object({
  playerName: z.string().min(1).max(80),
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
  flawlessRun: z.boolean().default(false)
}).strict();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function generateCertificateId(): string {
  const year = new Date().getFullYear();
  const random = randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  const random2 = randomUUID().replace(/-/g, "").slice(0, 4).toUpperCase();
  return `AH-${year}-${random}-${random2}`;
}

function computeVerificationHash(certificate: Certificate): string {
  const data = `${certificate.id}${certificate.playerName}${certificate.finalScore}`;
  return createHash("sha256").update(data).digest("hex");
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validation = CreateCertificateSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: "Invalid certificate data", details: validation.error.flatten() }, { status: 400 });
    }

    const runtime = getRuntime();
    const store = runtime.store;

    // Generate certificate
    const id = generateCertificateId();
    const completedAt = new Date().toISOString();
    const verificationHash = computeVerificationHash({
      id,
      playerName: validation.data.playerName,
      completedAt,
      finalScore: validation.data.finalScore,
      clearanceLevel: validation.data.clearanceLevel,
      campaigns: validation.data.campaigns,
      skillMastery: validation.data.skillMastery,
      badges: validation.data.badges,
      flawlessRun: validation.data.flawlessRun,
      verificationHash: ""
    });

    const certificate: Certificate = {
      ...validation.data,
      id,
      completedAt,
      verificationHash
    };

    // Validate
    const certValidation = CertificateSchema.safeParse(certificate);
    if (!certValidation.success) {
      return NextResponse.json({ error: "Certificate validation failed" }, { status: 500 });
    }

    // Store in SQLite
    store.saveCertificate(certValidation.data);

    // Generate PNG
    const pngBuffer = generateCertificatePNG(certValidation.data);

    return new NextResponse(new Uint8Array(pngBuffer), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="certificate-${id}.png"`,
        "X-Certificate-ID": id
      }
    });
  } catch (error) {
    console.error("Certificate generation failed:", error);
    return NextResponse.json({ error: "Certificate generation failed" }, { status: 500 });
  }
}

export async function GET(request: Request): Promise<NextResponse> {
  try {
    const runtime = getRuntime();
    const store = runtime.store;
    const certificates = store.listCertificates();
    return NextResponse.json({ certificates }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: "Failed to list certificates" }, { status: 500 });
  }
}