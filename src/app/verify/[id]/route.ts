import { notFound } from "next/navigation";
import { getRuntime } from "@/lib/server/runtime";
import { renderVerificationPage } from "@/lib/certificate/generator";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: Props) {
  const { id } = await params;
  const { store } = getRuntime();

  const certificate = store.getCertificateByVerificationHash(id);
  if (!certificate) {
    notFound();
  }

  const verification = {
    verified: true,
    certificate,
    verifiedAt: new Date().toISOString()
  };

  const html = renderVerificationPage(verification);
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600"
    }
  });
}