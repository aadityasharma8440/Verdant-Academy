"use client";

import {
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Megaphone,
  PlayCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  ClassroomCourseSummary,
  ClassroomPost,
  ClassroomRecordedClass,
} from "@/types";

interface ClassroomOverviewSectionProps {
  course: ClassroomCourseSummary;
  progressPercent: number;
  totalModules: number;
  totalLessons: number;
  completedCount: number;
  completedIds: string[];
  continueLesson: ClassroomRecordedClass | null;
  recentLessons: ClassroomRecordedClass[];
  announcements: ClassroomPost[];
  activeNotices: ClassroomPost[];
  onOpenLesson: (lessonId: string) => void;
  onOpenCurriculum: () => void;
  onOpenAnnouncements: () => void;
  formatDate: (dateString?: string | null) => string;
}

export function ClassroomOverviewSection({
  course,
  progressPercent,
  totalModules,
  totalLessons,
  completedCount,
  completedIds,
  continueLesson,
  recentLessons,
  announcements,
  activeNotices,
  onOpenLesson,
  onOpenCurriculum,
  onOpenAnnouncements,
  formatDate,
}: ClassroomOverviewSectionProps) {
  const remainingLessons = Math.max(0, totalLessons - completedCount);

  return (
    <div className="space-y-6">
      {/* Compact Progress & Structure Strip */}
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 sm:grid-cols-4 sm:gap-4 sm:p-5">
        <div>
          <p className="text-xs font-medium text-[#6B7280]">Course Progress</p>
          <p className="mt-1 text-xl font-bold text-[#1F2937]">{progressPercent}%</p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#6B7280]">Modules &amp; Lessons</p>
          <p className="mt-1 text-xl font-bold text-[#1F2937]">
            {totalModules}{" "}
            <span className="text-sm font-normal text-[#6B7280]">
              / {totalLessons} lessons
            </span>
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#6B7280]">Completed</p>
          <p className="mt-1 text-xl font-bold text-[#16A34A]">{completedCount}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#6B7280]">Remaining</p>
          <p className="mt-1 text-xl font-bold text-[#374151]">{remainingLessons}</p>
        </div>
      </div>

      {/* Continue Learning Banner */}
      {continueLesson ? (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#D5E1D7] bg-[#F9FAF9] p-5 sm:flex-row sm:items-center">
          <div className="min-w-0 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4B6B50]">
              <BookOpen className="h-3.5 w-3.5" />
              {completedCount > 0 ? "Continue Learning" : "Up Next"}
            </span>
            <h2 className="truncate text-base font-semibold text-[#1F2937] sm:text-lg">
              {continueLesson.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
              <span>{continueLesson.topic || "Course Module"}</span>
              {continueLesson.duration && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {continueLesson.duration}
                </span>
              )}
            </div>
          </div>
          <Button
            type="button"
            onClick={() => onOpenLesson(continueLesson.id)}
            className="shrink-0 bg-[#6B8F71] text-white hover:bg-[#587A5E]"
          >
            <PlayCircle className="h-4 w-4" />
            {completedCount > 0 ? "Resume Lesson" : "Start Lesson"}
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white p-8 text-center">
          <BookOpen className="mx-auto mb-2.5 h-8 w-8 text-[#6B8F71]" />
          <p className="text-sm font-semibold text-[#1F2937]">No lessons published yet</p>
          <p className="mt-1 text-xs text-[#6B7280]">
            Your instructor has not uploaded any curriculum lessons yet.
          </p>
        </div>
      )}

      {/* Main Overview Columns: Recent Lessons & Latest Announcements */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Recently Accessed &amp; Upcoming Lessons
            </h2>
            {recentLessons.length > 0 && (
              <Button variant="ghost" size="sm" onClick={onOpenCurriculum}>
                Open Curriculum
              </Button>
            )}
          </div>

          {recentLessons.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F9FAF9] p-6 text-center text-sm text-[#6B7280]">
              No lessons available yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB]">
              {recentLessons.map((lesson) => {
                const isDone = completedIds.includes(lesson.id);
                return (
                  <div
                    key={lesson.id}
                    className="flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                        ) : (
                          <PlayCircle className="h-4 w-4 text-[#6B8F71]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#1F2937]">
                          {lesson.title}
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          {lesson.topic || "General"}
                          {lesson.duration ? ` · ${lesson.duration}` : ""}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="shrink-0"
                    >
                      {isDone ? "Rewatch" : "Watch"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Latest Announcements & Notices */}
        <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Latest Announcements
            </h2>
            {(announcements.length > 0 || activeNotices.length > 0) && (
              <Button variant="ghost" size="sm" onClick={onOpenAnnouncements}>
                View All
              </Button>
            )}
          </div>

          {announcements.length === 0 && activeNotices.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F9FAF9] p-6 text-center">
              <Megaphone className="mx-auto mb-2 h-6 w-6 text-[#6B8F71]" />
              <p className="text-xs text-[#6B7280]">No announcements or notices yet.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {announcements.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className={`rounded-lg border p-3 ${
                    item.isImportant
                      ? "border-[#6B8F71] bg-[#EEF3EE]/60"
                      : "border-[#E5E7EB] bg-[#F9FAF9]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#4B6B50]">
                      {item.isImportant ? "Important" : "Announcement"}
                    </span>
                    <span className="text-[11px] text-[#6B7280]">
                      {formatDate(item.publishDate)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#1F2937]">{item.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#6B7280]">
                    {item.description}
                  </p>
                </div>
              ))}

              {activeNotices.slice(0, 2).map((notice) => (
                <div
                  key={notice.id}
                  className="rounded-lg border border-[#E5E7EB] bg-white p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className="gap-1 text-[10px] text-[#374151]">
                      <Bell className="h-3 w-3 text-[#6B8F71]" />
                      Notice
                    </Badge>
                    {notice.expiresAt && (
                      <span className="text-[11px] text-[#6B7280]">
                        Until {formatDate(notice.expiresAt)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[#1F2937]">
                    {notice.title}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Course Description */}
      {course.description && (
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <h2 className="text-base font-semibold text-[#1F2937]">About This Course</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#374151]">
            {course.description}
          </p>
        </div>
      )}
    </div>
  );
}
