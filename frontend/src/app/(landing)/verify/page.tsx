import type { Metadata } from "next";
import { CertificateVerifyLookup } from "@/components/common/CertificateVerifyClient";

export const metadata: Metadata = {
  title: "Verify Certificate | Verdant Academy",
  description: "Verify the authenticity of a Verdant Academy Certificate of Completion.",
};

export default function VerifyCertificateIndexPage() {
  return <CertificateVerifyLookup />;
}
