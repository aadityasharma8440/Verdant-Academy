"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  Loader2,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/EmptyState";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BrandLogo } from "@/components/common/BrandLogo";
import { QuizAttemptPlayer } from "@/components/classroom/QuizAttemptPlayer";
import { startQuizAttempt } from "@/lib/services/classroom.service";
import type { QuizAttemptDetail } from "@/types";

interface CertificateRecord {
  id: string;
  courseName: string;
  studentName: string;
  completionDate: string;
  instructor: string;
}

interface EligibleCourseItem {
  courseId: string;
  courseTitle: string;
  instructorName: string;
  isCourseCompleted: boolean;
  progressPercent: number;
  completedAt: string;
  certificate: {
    id: string;
    certificateNumber: string;
    studentName: string;
    courseTitle: string;
    instructorName: string;
    issuedAt: string;
  } | null;
  examQuiz: {
    id: string;
    title: string;
    durationMinutes: number;
    questionCount: number;
    totalMarks: number;
    passingPercent: number;
    attemptsUsed: number;
    maxAttempts: number;
    bestScorePercent: number;
    passed: boolean;
  } | null;
}

function formatShortDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function StudentCertificatesView() {
  const [activeCert, setActiveCert] = useState<CertificateRecord | null>(null);
  const [backendCerts, setBackendCerts] = useState<CertificateRecord[]>([]);
  const [eligibleCourses, setEligibleCourses] = useState<EligibleCourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [startingQuizCourseId, setStartingQuizCourseId] = useState<string | null>(null);
  const [claimingCourseId, setClaimingCourseId] = useState<string | null>(null);
  const [activeQuizAttempt, setActiveQuizAttempt] = useState<{
    courseId: string;
    courseTitle: string;
    attempt: QuizAttemptDetail;
  } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [certsRes, eligibleRes] = await Promise.all([
        fetch("/api/v1/certificates/my-certificates", { credentials: "include" }),
        fetch("/api/v1/certificates/eligible-courses", { credentials: "include" }),
      ]);

      if (certsRes.ok) {
        const json = await certsRes.json();
        const items = json?.data?.items ?? [];
        setBackendCerts(
          items.map(
            (c: {
              certificateNumber: string;
              courseTitle: string;
              studentName: string;
              issuedAt: string;
              instructorName: string;
            }) => ({
              id: c.certificateNumber,
              courseName: c.courseTitle,
              studentName: c.studentName,
              completionDate: formatShortDate(c.issuedAt),
              instructor: c.instructorName,
            }),
          ),
        );
      }

      if (eligibleRes.ok) {
        const json = await eligibleRes.json();
        setEligibleCourses(json?.data?.items ?? []);
      }
    } catch {
      // keep existing state on transient error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const [certsRes, eligibleRes] = await Promise.all([
          fetch("/api/v1/certificates/my-certificates", { credentials: "include" }),
          fetch("/api/v1/certificates/eligible-courses", { credentials: "include" }),
        ]);

        if (!active) return;

        if (certsRes.ok) {
          const json = await certsRes.json();
          const items = json?.data?.items ?? [];
          if (active) {
            setBackendCerts(
              items.map(
                (c: {
                  certificateNumber: string;
                  courseTitle: string;
                  studentName: string;
                  issuedAt: string;
                  instructorName: string;
                }) => ({
                  id: c.certificateNumber,
                  courseName: c.courseTitle,
                  studentName: c.studentName,
                  completionDate: formatShortDate(c.issuedAt),
                  instructor: c.instructorName,
                }),
              ),
            );
          }
        }

        if (eligibleRes.ok) {
          const json = await eligibleRes.json();
          if (active) {
            setEligibleCourses(json?.data?.items ?? []);
          }
        }
      } catch {
        // keep existing state on transient error
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void run();
    return () => {
      active = false;
    };
  }, []);

  const certificates = useMemo(() => {
    const map = new Map<string, CertificateRecord>();
    for (const cert of backendCerts) {
      map.set(cert.id, cert);
    }
    for (const item of eligibleCourses) {
      if (item.certificate) {
        map.set(item.certificate.certificateNumber, {
          id: item.certificate.certificateNumber,
          courseName: item.certificate.courseTitle,
          studentName: item.certificate.studentName,
          completionDate: formatShortDate(item.certificate.issuedAt),
          instructor: item.certificate.instructorName,
        });
      }
    }
    return Array.from(map.values());
  }, [backendCerts, eligibleCourses]);

  const pendingCourses = useMemo(
    () => eligibleCourses.filter((item) => !item.certificate),
    [eligibleCourses],
  );

  const handleStartCertificateTest = async (item: EligibleCourseItem) => {
    if (!item.examQuiz) return;
    setStartingQuizCourseId(item.courseId);
    try {
      const attempt = await startQuizAttempt(item.courseId, item.examQuiz.id);
      setActiveQuizAttempt({
        courseId: item.courseId,
        courseTitle: item.courseTitle,
        attempt,
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to start certificate test.",
      );
    } finally {
      setStartingQuizCourseId(null);
    }
  };

  const handleClaimCertificate = async (courseId: string) => {
    setClaimingCourseId(courseId);
    try {
      const res = await fetch(`/api/v1/certificates/generate/${courseId}`, {
        method: "POST",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || "Unable to issue certificate.");
      }
      toast.success("Certificate issued!");
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to issue certificate.",
      );
    } finally {
      setClaimingCourseId(null);
    }
  };

  const handlePrint = (cert: CertificateRecord) => {
    setActiveCert(cert);
    toast.success("Certificate preview ready. Click Print / Save PDF.");
  };

  if (activeQuizAttempt) {
    return (
      <div className="space-y-4">
        <div className="rounded-[12px] border border-[#E5E7EB] bg-[#F9FAF9] px-5 py-3.5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#6B8F71]">
            Certificate Assessment • {activeQuizAttempt.courseTitle}
          </p>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Score at least 70% to automatically earn your official certificate.
          </p>
        </div>

        <QuizAttemptPlayer
          courseId={activeQuizAttempt.courseId}
          initialAttempt={activeQuizAttempt.attempt}
          onExit={() => {
            setActiveQuizAttempt(null);
            void loadData();
          }}
          onAttemptUpdated={(updated) => {
            if (
              updated.status === "submitted" &&
              typeof updated.percentage === "number" &&
              updated.percentage >= 70
            ) {
              toast.success(
                "You passed with 70%+! Your certificate will be issued automatically once 100% of the course is completed.",
              );
              void loadData();
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
          Certificates
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Complete your enrolled courses, pass the 70% certificate test, and download verified credentials.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 rounded-[12px] border border-[#E5E7EB] bg-white p-6 text-sm text-[#6B7280]">
          <Loader2 className="h-4 w-4 animate-spin text-[#6B8F71]" />
          Loading your completed courses and certificates...
        </div>
      ) : (
        <>
          {pendingCourses.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#1F2937]">
                  Pending Certifications & Tests
                </h2>
                <Badge className="bg-[#EEF3EE] text-[#2F4835]">
                  {pendingCourses.length} Pending
                </Badge>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {pendingCourses.map((item) => {
                  const quiz = item.examQuiz;
                  const maxAttemptsReached =
                    quiz !== null &&
                    quiz.maxAttempts > 0 &&
                    quiz.attemptsUsed >= quiz.maxAttempts &&
                    !quiz.passed;

                  return (
                    <article
                      key={item.courseId}
                      className="flex flex-col justify-between rounded-[12px] border border-[#D5E1D7] bg-[#F9FAF9] p-6 shadow-xs"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            className={
                              item.isCourseCompleted
                                ? "bg-[#EEF3EE] text-[#2F4835]"
                                : "bg-amber-50 text-amber-800"
                            }
                          >
                            {item.isCourseCompleted
                              ? "100% Course Completed"
                              : `${item.progressPercent}% Completed`}
                          </Badge>
                          <span className="text-xs text-[#6B7280]">
                            {item.isCourseCompleted
                              ? formatShortDate(item.completedAt)
                              : "In Progress"}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-[#1F2937]">
                          {item.courseTitle}
                        </h3>
                        <p className="text-sm text-[#6B7280]">
                          Instructor: {item.instructorName}
                        </p>

                        {quiz ? (
                          <div className="rounded-[10px] border border-[#E5E7EB] bg-white p-4 text-sm">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-semibold text-[#1F2937]">
                                {quiz.title}
                              </p>
                              <Badge variant="outline">Pass: {quiz.passingPercent}%</Badge>
                            </div>
                            <p className="mt-1 text-xs text-[#6B7280]">
                              {quiz.questionCount} Questions • {quiz.durationMinutes} min •{" "}
                              {quiz.totalMarks} Marks
                            </p>
                            {!item.isCourseCompleted && (
                              <p className="mt-2 text-xs font-medium text-[#4B6B50]">
                                {quiz.passed
                                  ? `Exam Passed (${quiz.bestScorePercent}%)! Complete 100% of course lessons to unlock your certificate.`
                                  : "You can take this test now. Complete 100% of course lessons and score 70%+ to earn your certificate."}
                              </p>
                            )}
                            {quiz.attemptsUsed > 0 && (
                              <p className="mt-2 text-xs font-medium text-[#374151]">
                                Attempts: {quiz.attemptsUsed}
                                {quiz.maxAttempts > 0 ? ` / ${quiz.maxAttempts}` : ""} • Best
                                Score: {quiz.bestScorePercent}%
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="rounded-[10px] border border-[#E5E7EB] bg-white p-4 text-xs text-[#6B7280]">
                            No certificate quiz has been added by the instructor yet. You can claim your completion certificate directly.
                          </div>
                        )}
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#E5E7EB] pt-4">
                        {quiz && !quiz.passed && (
                          <Button
                            type="button"
                            size="sm"
                            disabled={
                              startingQuizCourseId === item.courseId || maxAttemptsReached
                            }
                            onClick={() => handleStartCertificateTest(item)}
                          >
                            {startingQuizCourseId === item.courseId ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <ClipboardCheck className="h-4 w-4" />
                            )}
                            {maxAttemptsReached
                              ? "Max Attempts Reached"
                              : quiz.attemptsUsed > 0
                                ? "Retake Certificate Test"
                                : "Take Certificate Test"}
                          </Button>
                        )}
                        {!item.isCourseCompleted ? (
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/student/classroom/${item.courseId}`}>
                              Continue Course ({item.progressPercent}%)
                            </Link>
                          </Button>
                        ) : !quiz || quiz.passed ? (
                          <Button
                            type="button"
                            size="sm"
                            disabled={claimingCourseId === item.courseId}
                            onClick={() => handleClaimCertificate(item.courseId)}
                          >
                            {claimingCourseId === item.courseId ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4" />
                            )}
                            Claim Certificate
                          </Button>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-[#1F2937]">
              Earned Certificates
            </h2>

            {certificates.length === 0 ? (
              <EmptyState
                icon={<Award className="h-8 w-8 text-[#6B8F71]" />}
                title="No certificates earned yet"
                description="Finish 100% of an enrolled course and pass its 70% certificate test to unlock your official Verdant Academy certificate."
                actionLabel="Go to My Learning"
                actionHref="/student/my-courses"
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {certificates.map((cert) => (
                  <article
                    key={cert.id}
                    className="flex flex-col justify-between rounded-[12px] border border-[#E5E7EB] bg-white p-6 shadow-xs"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="success">Verified Completion</Badge>
                        <span className="font-mono text-xs text-[#6B7280]">
                          {cert.id}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#1F2937]">
                        {cert.courseName}
                      </h3>
                      <div className="space-y-1 text-sm text-[#6B7280]">
                        <p>
                          Recipient:{" "}
                          <strong className="text-[#1F2937]">{cert.studentName}</strong>
                        </p>
                        <p>Instructor: {cert.instructor}</p>
                        <p>Issued: {cert.completionDate}</p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#E5E7EB] pt-4">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setActiveCert(cert)}
                      >
                        <Eye className="h-4 w-4" />
                        View Certificate
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handlePrint(cert)}
                      >
                        <Download className="h-4 w-4" />
                        Download / Print
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/verify/${encodeURIComponent(cert.id)}`}>
                          <ShieldCheck className="h-4 w-4 text-[#6B8F71]" />
                          Verify
                        </Link>
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* Printable Certificate Template Modal */}
      <Dialog
        open={Boolean(activeCert)}
        onOpenChange={(open) => !open && setActiveCert(null)}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Certificate of Completion</DialogTitle>
          </DialogHeader>

          {activeCert && (
            <div className="space-y-5">
              <div className="rounded-[12px] border-2 border-[#6B8F71] bg-[#F9FAF9] p-8 text-center">
                <div className="mx-auto flex justify-center">
                  <BrandLogo />
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#6B8F71]">
                  Certificate of Completion
                </p>
                <p className="mt-3 text-sm text-[#6B7280]">
                  This certifies that
                </p>
                <h3 className="mt-1 text-3xl font-bold tracking-tight text-[#1F2937]">
                  {activeCert.studentName}
                </h3>
                <p className="mt-3 text-sm text-[#6B7280]">
                  has successfully completed the online curriculum for
                </p>
                <p className="mt-2 text-xl font-semibold text-[#374151]">
                  {activeCert.courseName}
                </p>

                <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#D5E1D7] pt-5 text-xs text-[#6B7280] sm:grid-cols-3">
                  <div>
                    <p className="font-semibold text-[#1F2937]">
                      {activeCert.instructor}
                    </p>
                    <p>Lead Instructor</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#1F2937]">
                      {activeCert.completionDate}
                    </p>
                    <p>Date Awarded</p>
                  </div>
                  <div>
                    <p className="font-mono font-semibold text-[#1F2937]">
                      {activeCert.id}
                    </p>
                    <p>Certificate ID</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveCert(null)}
                >
                  Close
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    toast.success("Opening print dialog for PDF export");
                    window.print();
                  }}
                >
                  <Printer className="h-4 w-4" />
                  Print / Save PDF
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
