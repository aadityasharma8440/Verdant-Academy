"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, Copy, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface VerifiedCertificate {
  isVerified: boolean;
  certificateNumber: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
  issuedAt: string;
  status: string;
}

export function CertificateVerifyLookup() {
  const router = useRouter();
  const [certId, setCertId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = certId.trim();
    if (!cleaned) return;
    router.push(`/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#D5E1D7] bg-[#EEF3EE] text-[#6B8F71]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
              Verify a Certificate
            </h1>
            <p className="text-sm text-[#6B7280]">
              Enter a Verdant Academy Credential ID to confirm its authenticity.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Input
            value={certId}
            onChange={(e) => setCertId(e.target.value)}
            placeholder="e.g. VA-CERT-2026-..."
            aria-label="Certificate ID"
            className="flex-1"
          />
          <Button type="submit" disabled={!certId.trim()}>
            <Search className="h-4 w-4" />
            Verify
          </Button>
        </form>
      </div>
    </section>
  );
}

export function CertificateVerifyResult({
  certificateNumber,
}: {
  certificateNumber: string;
}) {
  const [loadedCertNum, setLoadedCertNum] = useState<string | null>(null);
  const [certificate, setCertificate] = useState<VerifiedCertificate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const loading = loadedCertNum !== certificateNumber;

  useEffect(() => {
    let active = true;
    fetch(`/api/v1/certificates/verify/${encodeURIComponent(certificateNumber)}`)
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) {
          throw new Error(payload?.message || "Certificate could not be verified.");
        }
        return payload?.data as VerifiedCertificate;
      })
      .then((data) => {
        if (active) {
          setCertificate(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setCertificate(null);
          setError(err instanceof Error ? err.message : "Verification failed.");
        }
      })
      .finally(() => {
        if (active) setLoadedCertNum(certificateNumber);
      });

    return () => {
      active = false;
    };
  }, [certificateNumber]);

  const copyShareUrl = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    toast.success("Verification link copied to clipboard");
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-8 shadow-sm">
        {loading ? (
          <div className="py-12 text-center text-sm text-[#6B7280]">
            Verifying credential <span className="font-mono font-semibold">{certificateNumber}</span>...
          </div>
        ) : error || !certificate ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-[#1F2937]">
              Credential Not Verified
            </h1>
            <p className="text-sm text-[#6B7280]">
              {error || `No valid certificate found for "${certificateNumber}".`}
            </p>
            <Button asChild variant="outline">
              <Link href="/verify">Try Another ID</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF3EE] text-[#16A34A]">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <Badge variant="success">Official Verified Credential</Badge>
                  <p className="mt-1 font-mono text-xs text-[#6B7280]">
                    {certificate.certificateNumber}
                  </p>
                </div>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={copyShareUrl}>
                <Copy className="h-3.5 w-3.5" />
                Copy Link
              </Button>
            </div>

            <div className="space-y-4 rounded-[12px] border border-[#D5E1D7] bg-[#F9FAF9] p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6B8F71]">
                <Award className="h-4 w-4" />
                Verdant Academy Certificate of Completion
              </div>
              <div>
                <p className="text-xs text-[#6B7280]">Awarded To</p>
                <p className="text-xl font-bold text-[#1F2937]">
                  {certificate.studentName}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B7280]">Course Completed</p>
                <p className="text-base font-semibold text-[#1F2937]">
                  {certificate.courseTitle}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 pt-2 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#6B7280]">Instructor</p>
                  <p className="font-medium text-[#374151]">
                    {certificate.instructorName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B7280]">Issued Date</p>
                  <p className="font-medium text-[#374151]">
                    {new Date(certificate.issuedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/verify">Verify Another</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/courses">Explore Courses</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
