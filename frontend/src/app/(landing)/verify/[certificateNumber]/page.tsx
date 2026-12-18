import type { Metadata } from "next";
import { CertificateVerifyResult } from "@/components/common/CertificateVerifyClient";

export const metadata: Metadata = {
  title: "Certificate Verification | CoreCraft",
  description: "Official public credential verification for CoreCraft.",
};

interface PageProps {
  params: Promise<{ certificateNumber: string }>;
}

export default async function VerifyCertificateDetailPage({ params }: PageProps) {
  const { certificateNumber } = await params;
  return <CertificateVerifyResult certificateNumber={decodeURIComponent(certificateNumber)} />;
}
