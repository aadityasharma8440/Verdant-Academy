import type { Metadata } from "next";
import { CertificateVerifyLookup } from "@/components/common/CertificateVerifyClient";

export const metadata: Metadata = {
  title: "Verify Certificate | CoreCraft",
  description: "Verify the authenticity of a CoreCraft Certificate of Completion.",
};

export default function VerifyCertificateIndexPage() {
  return <CertificateVerifyLookup />;
}
