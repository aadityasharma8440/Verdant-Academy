"use client";

import Link from "next/link";
import { ArrowLeft, Calendar, Clock, PlayCircle, User as UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ClassroomCourseSummary, ClassroomEnrollmentSummary } from "@/types";

interface ClassroomHeaderProps {
  course: ClassroomCourseSummary;
  enrollment: ClassroomEnrollmentSummary | null;
  progressPercent: number;
  completedCount: number;
  totalLessons: number;
  hasLessons: boolean;
  onContinueLearning: () => void;
  formatDate: (dateString?: string | null) => string;
}

export function ClassroomHeader({
  course,
  enrollment,
  progressPercent,
  completedCount,
  totalLessons,
  hasLessons,
  onContinueLearning,
  formatDate,
}: ClassroomHeaderProps) {
  return (
    <header className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/student/my-learning"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] transition-colors hover:text-[#1F2937]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              My Learning
            </Link>
            <span className="text-[#E5E7EB]">/</span>
            {course.category?.name && (
              <Badge className="bg-[#EEF3EE] text-[#3B5941] hover:bg-[#EEF3EE]">
                {course.category.name}
              </Badge>
            )}
            {course.level && (
              <Badge variant="outline" className="capitalize text-[#374151]">
                {course.level}
              </Badge>
            )}
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#1F2937] sm:text-2xl">
              {course.title}
            </h1>
            {course.subtitle && (
              <p className="mt-1 max-w-3xl text-sm text-[#6B7280]">{course.subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-0.5 text-xs text-[#6B7280]">
            {course.instructor?.name && (
              <span className="inline-flex items-center gap-1.5">
                <UserIcon className="h-3.5 w-3.5 text-[#6B8F71]" />
                <span>Instructor:</span>
                <strong className="font-medium text-[#1F2937]">
                  {course.instructor.name}
                </strong>
              </span>
            )}
            {enrollment?.enrolledAt && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#6B8F71]" />
                <span>Enrolled {formatDate(enrollment.enrolledAt)}</span>
              </span>
            )}
            {enrollment?.expiresAt && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#6B8F71]" />
                <span>Access until {formatDate(enrollment.expiresAt)}</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
          <div className="w-full min-w-[210px] space-y-1.5 sm:w-56">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#6B7280]">Course Progress</span>
              <span className="font-semibold text-[#1F2937]">
                {progressPercent}%{" "}
                <span className="font-normal text-[#6B7280]">
                  ({completedCount}/{totalLessons})
                </span>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
              <div
                className="h-full rounded-full bg-[#6B8F71] transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              />
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={onContinueLearning}
            disabled={!hasLessons}
            className="w-full bg-[#6B8F71] text-white hover:bg-[#587A5E] sm:w-auto"
          >
            <PlayCircle className="h-4 w-4" />
            {completedCount > 0 && completedCount < totalLessons
              ? "Continue Learning"
              : completedCount === totalLessons && totalLessons > 0
                ? "Review Curriculum"
                : "Start Learning"}
          </Button>
        </div>
      </div>
    </header>
  );
}
