import { notFound } from "next/navigation";
import { getRuntime } from "@/lib/server/runtime";
import { CertificateSchema } from "@/lib/certificate/types";
import { renderCertificate } from "@/lib/certificate/generator";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: Props) {
  const { id } = await params;
  const { store } = getRuntime();

  const certificate = store.getCertificate(id);
  if (!certificate) {
    notFound();
  }

  const validated = CertificateSchema.parse(certificate);

  const canvas = await renderCertificate(validated);
  const buffer = canvas.toBuffer("image/png");

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable"
    }
  });
}