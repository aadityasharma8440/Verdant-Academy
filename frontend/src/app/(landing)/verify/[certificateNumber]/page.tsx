import type { Metadata } from "next";
import { CertificateVerifyResult } from "@/components/common/CertificateVerifyClient";

export const metadata: Metadata = {
  title: "Certificate Verification | Verdant Academy",
  description: "Official public credential verification for Verdant Academy.",
};

interface PageProps {
  params: Promise<{ certificateNumber: string }>;
}

export default async function VerifyCertificateDetailPage({ params }: PageProps) {
  const { certificateNumber } = await params;
  return <CertificateVerifyResult certificateNumber={decodeURIComponent(certificateNumber)} />;
}
