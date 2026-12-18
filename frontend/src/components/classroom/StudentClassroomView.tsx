"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FileQuestion,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Lock,
  Megaphone,
  MessageSquare,
  RefreshCw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageLoadingState } from "@/components/common/LoadingState";
import { ClassroomHeader } from "@/components/classroom/ClassroomHeader";
import { ClassroomOverviewSection } from "@/components/classroom/ClassroomOverviewSection";
import {
  ClassroomCurriculumPlayer,
  type CurriculumModuleGroup,
} from "@/components/classroom/ClassroomCurriculumPlayer";
import { ClassroomDiscussionsPanel } from "@/components/classroom/ClassroomDiscussionsPanel";
import { ClassroomAssignmentsPanel } from "@/components/classroom/ClassroomAssignmentsPanel";
import { ClassroomQuizzesPanel } from "@/components/classroom/ClassroomQuizzesPanel";
import { useStudent } from "@/providers/StudentProvider";
import {
  getCourseClassroom,
  markClassroomPostAsRead,
} from "@/lib/services/classroom.service";
import type {
  ClassroomData,
  ClassroomPost,
  ClassroomRecordedClass,
  ClassroomStudyMaterial,
} from "@/types";

interface StudentClassroomViewProps {
  courseId: string;
}

type ClassroomTab =
  | "overview"
  | "curriculum"
  | "announcements"
  | "materials"
  | "discussions"
  | "assignments"
  | "quizzes";

function formatDate(dateString?: string | null): string {
  if (!dateString) return "—";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "File";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function StudentClassroomView({ courseId }: StudentClassroomViewProps) {
  const {
    enrollments,
    refreshCourseProgress,
    toggleLessonComplete,
    setActiveLesson,
  } = useStudent();

  const [classroom, setClassroom] = useState<ClassroomData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ClassroomTab>("overview");

  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [isTogglingLesson, setIsTogglingLesson] = useState(false);
  const [savedPositions, setSavedPositions] = useState<Record<string, number>>({});
  const lastSavedSecRef = useRef<Record<string, number>>({});

  const [updatesView, setUpdatesView] = useState<"announcements" | "notices">(
    "announcements"
  );
  const [noticeFilter, setNoticeFilter] = useState<"all" | "active" | "expired">("all");
  const [materialSearch, setMaterialSearch] = useState("");
  const [materialTopicFilter, setMaterialTopicFilter] = useState("all");
  const [markingPostId, setMarkingPostId] = useState<string | null>(null);

  const resolvedCourseId = classroom?.course.id || courseId;

  const loadClassroomData = useCallback(async () => {
    try {
      const data = await getCourseClassroom(courseId);
      setClassroom(data);
      setErrorMessage(null);
      if (data.recordedClasses.length > 0) {
        setSelectedLessonId((prev) =>
          prev && data.recordedClasses.some((c) => c.id === prev)
            ? prev
            : data.recordedClasses[0].id
        );
      } else {
        setSelectedLessonId(null);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to load course classroom."
      );
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    let active = true;
    getCourseClassroom(courseId)
      .then((data) => {
        if (!active) return;
        setClassroom(data);
        setErrorMessage(null);
        if (data.recordedClasses.length > 0) {
          setSelectedLessonId(data.recordedClasses[0].id);
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorMessage(
          err instanceof Error ? err.message : "Unable to load course classroom."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [courseId]);

  // Sync saved progress & video resume positions
  useEffect(() => {
    if (!/^[0-9a-fA-F]{24}$/.test(resolvedCourseId)) return;
    let active = true;
    refreshCourseProgress(resolvedCourseId).catch(() => undefined);
    fetch(`/api/v1/progress/course/${encodeURIComponent(resolvedCourseId)}`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload?.data?.lessonPositions) return;
        setSavedPositions(payload.data.lessonPositions);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [resolvedCourseId, refreshCourseProgress]);

  const persistLessonPosition = useCallback((lessonId: string, seconds: number) => {
    if (!/^[0-9a-fA-F]{24}$/.test(lessonId)) return;
    const last = lastSavedSecRef.current[lessonId] ?? -10;
    if (Math.abs(seconds - last) < 5) return;
    lastSavedSecRef.current[lessonId] = seconds;
    fetch(`/api/v1/progress/lesson/${encodeURIComponent(lessonId)}/position`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ positionSeconds: seconds }),
    }).catch(() => undefined);
  }, []);

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage(null);
    void loadClassroomData();
  };

  const handleMarkAsRead = async (post: ClassroomPost) => {
    if (!post.isUnread || markingPostId === post.id) return;
    setMarkingPostId(post.id);
    try {
      await markClassroomPostAsRead(courseId, post.id);
      setClassroom((prev) => {
        if (!prev) return prev;
        const updatedAnnouncements = prev.announcements.map((item) =>
          item.id === post.id ? { ...item, isUnread: false } : item
        );
        const unreadCount = updatedAnnouncements.filter((item) => item.isUnread).length;
        return {
          ...prev,
          announcements: updatedAnnouncements,
          stats: {
            ...prev.stats,
            unreadAnnouncementCount: unreadCount,
          },
        };
      });
    } catch {
      // Keep UI responsive if mark-read fails
    } finally {
      setMarkingPostId(null);
    }
  };

  // Group lessons hierarchically by module (topic) in course order
  const { modules, orderedLessons } = useMemo(() => {
    if (!classroom || classroom.recordedClasses.length === 0) {
      return { modules: [] as CurriculumModuleGroup[], orderedLessons: [] as ClassroomRecordedClass[] };
    }

    // Preserve backend sequence (already sorted by { order: 1, recordedAt: 1, createdAt: 1 })
    const sorted = [...classroom.recordedClasses].sort(
      (a, b) => (a.order ?? 0) - (b.order ?? 0)
    );

    const groupMap = new Map<string, ClassroomRecordedClass[]>();
    for (const item of sorted) {
      const modTitle = item.topic?.trim() || "Course Lessons";
      if (!groupMap.has(modTitle)) {
        groupMap.set(modTitle, []);
      }
      groupMap.get(modTitle)!.push(item);
    }

    const moduleGroups: CurriculumModuleGroup[] = Array.from(groupMap.entries()).map(
      ([moduleTitle, lessons]) => ({ moduleTitle, lessons })
    );

    return { modules: moduleGroups, orderedLessons: sorted };
  }, [classroom]);

  const studentProgress = enrollments.find((e) => e.courseId === resolvedCourseId);
  const currentLessonId = studentProgress?.currentLessonId;
  const completedIds = useMemo(
    () => studentProgress?.completedLessonIds ?? [],
    [studentProgress]
  );

  const totalLessons = orderedLessons.length;
  const completedCount = useMemo(
    () => orderedLessons.filter((l) => completedIds.includes(l.id)).length,
    [orderedLessons, completedIds]
  );
  const progressPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const activeLesson: ClassroomRecordedClass | null = useMemo(() => {
    if (orderedLessons.length === 0) return null;
    if (selectedLessonId) {
      const found = orderedLessons.find((l) => l.id === selectedLessonId);
      if (found) return found;
    }
    if (currentLessonId) {
      const resumed = orderedLessons.find((l) => l.id === currentLessonId);
      if (resumed) return resumed;
    }
    return orderedLessons[0];
  }, [orderedLessons, selectedLessonId, currentLessonId]);

  const continueLesson: ClassroomRecordedClass | null = useMemo(() => {
    if (orderedLessons.length === 0) return null;
    if (currentLessonId) {
      const current = orderedLessons.find((l) => l.id === currentLessonId);
      if (current) return current;
    }
    const firstIncomplete = orderedLessons.find((l) => !completedIds.includes(l.id));
    return firstIncomplete || orderedLessons[0];
  }, [orderedLessons, currentLessonId, completedIds]);

  const filteredNotices = useMemo(() => {
    if (!classroom) return [];
    return classroom.notices.filter((notice) => {
      if (noticeFilter === "active") return !notice.isExpired;
      if (noticeFilter === "expired") return notice.isExpired;
      return true;
    });
  }, [classroom, noticeFilter]);

  const materialTopics = useMemo(() => {
    if (!classroom) return [];
    return Array.from(
      new Set(classroom.studyMaterials.map((item) => item.topic || "General"))
    );
  }, [classroom]);

  const filteredMaterials = useMemo(() => {
    if (!classroom) return [];
    const q = materialSearch.trim().toLowerCase();
    return classroom.studyMaterials.filter((item) => {
      const topic = item.topic || "General";
      const matchesTopic = materialTopicFilter === "all" || topic === materialTopicFilter;
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        topic.toLowerCase().includes(q);
      return matchesTopic && matchesSearch;
    });
  }, [classroom, materialSearch, materialTopicFilter]);

  if (isLoading) {
    return <PageLoadingState />;
  }

  if (errorMessage || !classroom) {
    const isAccessDenied =
      errorMessage?.toLowerCase().includes("enrolled") ||
      errorMessage?.toLowerCase().includes("permission");
    return (
      <div className="mx-auto max-w-2xl py-12">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF3EE] text-[#4B6B50]">
            {isAccessDenied ? (
              <Lock className="h-7 w-7" />
            ) : (
              <AlertCircle className="h-7 w-7 text-[#DC2626]" />
            )}
          </div>
          <h1 className="text-xl font-semibold text-[#1F2937]">
            {isAccessDenied ? "Enrollment Required" : "Unable to Open Classroom"}
          </h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            {errorMessage || "We could not load this course classroom."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="outline">
              <Link href="/student/my-learning">
                <ArrowLeft className="h-4 w-4" />
                Back to My Learning
              </Link>
            </Button>
            {!isAccessDenied && (
              <Button onClick={handleRetry}>
                <RefreshCw className="h-4 w-4" />
                Try Again
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const { course, enrollment, stats, announcements, notices } = classroom;
  const activeNotices = notices.filter((n) => !n.isExpired);

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setActiveLesson(resolvedCourseId, lessonId);
    setActiveTab("curriculum");
  };

  const handleContinueLearning = () => {
    if (continueLesson) {
      setSelectedLessonId(continueLesson.id);
      setActiveLesson(resolvedCourseId, continueLesson.id);
    }
    setActiveTab("curriculum");
  };

  const handleToggleComplete = async (lessonId: string) => {
    if (isTogglingLesson) return;
    setIsTogglingLesson(true);
    try {
      await toggleLessonComplete(resolvedCourseId, lessonId);
    } finally {
      setIsTogglingLesson(false);
    }
  };

  const handleLessonEnded = (lessonId: string) => {
    if (!completedIds.includes(lessonId)) {
      void toggleLessonComplete(resolvedCourseId, lessonId);
    }
  };

  return (
    <div className="space-y-6">
      <ClassroomHeader
        course={course}
        enrollment={enrollment}
        progressPercent={progressPercent}
        completedCount={completedCount}
        totalLessons={totalLessons}
        hasLessons={totalLessons > 0}
        onContinueLearning={handleContinueLearning}
        formatDate={formatDate}
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as ClassroomTab)}
        className="space-y-5"
      >
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl border border-[#E5E7EB] bg-white p-1.5">
          <TabsTrigger value="overview" className="gap-1.5">
            <LayoutDashboard className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="curriculum" className="gap-1.5">
            <BookOpen className="h-4 w-4" />
            Curriculum
            {totalLessons > 0 && (
              <Badge variant="secondary" className="ml-0.5 text-[11px]">
                {totalLessons}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="announcements" className="gap-1.5">
            <Megaphone className="h-4 w-4" />
            Announcements
            {stats.unreadAnnouncementCount > 0 ? (
              <Badge className="ml-0.5 bg-[#6B8F71] text-[11px] text-white">
                {stats.unreadAnnouncementCount}
              </Badge>
            ) : (
              announcements.length + activeNotices.length > 0 && (
                <Badge variant="secondary" className="ml-0.5 text-[11px]">
                  {announcements.length + activeNotices.length}
                </Badge>
              )
            )}
          </TabsTrigger>
          <TabsTrigger value="materials" className="gap-1.5">
            <FolderOpen className="h-4 w-4" />
            Study Materials
            {stats.studyMaterialsCount > 0 && (
              <Badge variant="secondary" className="ml-0.5 text-[11px]">
                {stats.studyMaterialsCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="discussions" className="gap-1.5">
            <MessageSquare className="h-4 w-4" />
            Discussions
          </TabsTrigger>
          <TabsTrigger value="assignments" className="gap-1.5">
            <ClipboardList className="h-4 w-4" />
            Assignments
          </TabsTrigger>
          <TabsTrigger value="quizzes" className="gap-1.5">
            <FileQuestion className="h-4 w-4" />
            Quizzes
          </TabsTrigger>
        </TabsList>

        {/* 1. OVERVIEW */}
        <TabsContent value="overview">
          <ClassroomOverviewSection
            course={course}
            progressPercent={progressPercent}
            totalModules={modules.length}
            totalLessons={totalLessons}
            completedCount={completedCount}
            completedIds={completedIds}
            continueLesson={continueLesson}
            recentLessons={orderedLessons.slice(0, 5)}
            announcements={announcements}
            activeNotices={activeNotices}
            onOpenLesson={handleSelectLesson}
            onOpenCurriculum={() => setActiveTab("curriculum")}
            onOpenAnnouncements={() => setActiveTab("announcements")}
            formatDate={formatDate}
          />
        </TabsContent>

        {/* 2. CURRICULUM (Primary Learning Area) */}
        <TabsContent value="curriculum">
          <ClassroomCurriculumPlayer
            courseId={resolvedCourseId}
            courseTitle={course.title}
            modules={modules}
            orderedLessons={orderedLessons}
            activeLesson={activeLesson}
            completedIds={completedIds}
            studyMaterials={classroom.studyMaterials}
            savedPositions={savedPositions}
            isTogglingLesson={isTogglingLesson}
            onSelectLesson={handleSelectLesson}
            onToggleComplete={(id) => void handleToggleComplete(id)}
            onTimeUpdate={(id, sec) => {
              setSavedPositions((prev) => ({ ...prev, [id]: sec }));
              persistLessonPosition(id, sec);
            }}
            onLessonEnded={handleLessonEnded}
            formatBytes={formatBytes}
          />
        </TabsContent>

        {/* 3. ANNOUNCEMENTS & NOTICES */}
        <TabsContent value="announcements" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white p-3.5">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={updatesView === "announcements" ? "default" : "outline"}
                onClick={() => setUpdatesView("announcements")}
                className={
                  updatesView === "announcements"
                    ? "bg-[#6B8F71] text-white hover:bg-[#587A5E]"
                    : ""
                }
              >
                <Megaphone className="h-3.5 w-3.5" />
                Announcements ({announcements.length})
              </Button>
              <Button
                type="button"
                size="sm"
                variant={updatesView === "notices" ? "default" : "outline"}
                onClick={() => setUpdatesView("notices")}
                className={
                  updatesView === "notices"
                    ? "bg-[#6B8F71] text-white hover:bg-[#587A5E]"
                    : ""
                }
              >
                <Bell className="h-3.5 w-3.5" />
                Notices ({notices.length})
              </Button>
            </div>

            {updatesView === "notices" && (
              <div className="flex items-center gap-1.5">
                {(["all", "active", "expired"] as const).map((mode) => (
                  <Button
                    key={mode}
                    size="sm"
                    variant={noticeFilter === mode ? "secondary" : "ghost"}
                    onClick={() => setNoticeFilter(mode)}
                    className="h-7 text-xs capitalize"
                  >
                    {mode}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {updatesView === "announcements" ? (
            announcements.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white p-10 text-center">
                <Megaphone className="mx-auto mb-3 h-9 w-9 text-[#6B8F71]" />
                <h3 className="text-base font-semibold text-[#1F2937]">
                  No Course Announcements Yet
                </h3>
                <p className="mt-1 text-sm text-[#6B7280]">
                  Important updates from your instructor will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {announcements.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border bg-white p-5 transition ${
                      item.isImportant
                        ? "border-[#6B8F71]"
                        : "border-[#E5E7EB]"
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.isImportant && (
                            <Badge className="bg-[#6B8F71] text-white hover:bg-[#6B8F71]">
                              Important
                            </Badge>
                          )}
                          {item.isUnread ? (
                            <Badge className="bg-[#EEF3EE] text-[#3B5941] hover:bg-[#EEF3EE]">
                              Unread
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[#6B7280]">
                              <CheckCircle2 className="mr-1 h-3 w-3 text-[#16A34A]" />
                              Read
                            </Badge>
                          )}
                          <span className="text-xs text-[#6B7280]">
                            Published {formatDate(item.publishDate)}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-[#1F2937]">
                          {item.title}
                        </h3>
                        {item.author?.name && (
                          <p className="text-xs text-[#6B7280]">
                            Posted by {item.author.name}
                            {item.author.role ? ` (${item.author.role})` : ""}
                          </p>
                        )}
                      </div>
                      {item.isUnread && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={markingPostId === item.id}
                          onClick={() => void handleMarkAsRead(item)}
                        >
                          <CheckCircle2 className="h-4 w-4 text-[#6B8F71]" />
                          {markingPostId === item.id ? "Marking..." : "Mark as Read"}
                        </Button>
                      )}
                    </div>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#374151]">
                      {item.description}
                    </p>
                    {item.attachment?.url && (
                      <div className="mt-4">
                        <a
                          href={item.attachment.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAF9] px-3 py-2 text-xs font-medium text-[#1F2937] hover:border-[#6B8F71]"
                        >
                          <FileText className="h-4 w-4 text-[#6B8F71]" />
                          {item.attachment.title || "View Attachment"}
                          <ExternalLink className="h-3.5 w-3.5 text-[#6B7280]" />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          ) : filteredNotices.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white p-10 text-center">
              <Bell className="mx-auto mb-3 h-9 w-9 text-[#6B8F71]" />
              <h3 className="text-base font-semibold text-[#1F2937]">No Notices Found</h3>
              <p className="mt-1 text-sm text-[#6B7280]">
                There are no notices matching the selected filter.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNotices.map((notice) => (
                <div
                  key={notice.id}
                  className={`rounded-xl border p-5 ${
                    notice.isExpired
                      ? "border-[#E5E7EB] bg-[#F9FAF9] opacity-80"
                      : "border-[#E5E7EB] bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {notice.isExpired ? (
                        <Badge variant="secondary" className="bg-[#F3F4F6] text-[#6B7280]">
                          Expired
                        </Badge>
                      ) : (
                        <Badge className="bg-[#EEF3EE] text-[#3B5941] hover:bg-[#EEF3EE]">
                          Active Notice
                        </Badge>
                      )}
                      {notice.isImportant && !notice.isExpired && (
                        <Badge className="bg-[#6B8F71] text-white hover:bg-[#6B8F71]">
                          Priority
                        </Badge>
                      )}
                      <span className="text-xs text-[#6B7280]">
                        Posted {formatDate(notice.publishDate)}
                      </span>
                    </div>
                    {notice.expiresAt && (
                      <span className="text-xs font-medium text-[#6B7280]">
                        {notice.isExpired ? "Expired on " : "Valid until "}
                        {formatDate(notice.expiresAt)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[#1F2937]">
                    {notice.title}
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#374151]">
                    {notice.description}
                  </p>
                  {notice.attachment?.url && (
                    <div className="mt-4">
                      <a
                        href={notice.attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-medium text-[#1F2937] hover:border-[#6B8F71]"
                      >
                        <Download className="h-4 w-4 text-[#6B8F71]" />
                        {notice.attachment.title || "Download Notice Attachment"}
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* 4. STUDY MATERIALS */}
        <TabsContent value="materials" className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <Input
                value={materialSearch}
                onChange={(e) => setMaterialSearch(e.target.value)}
                placeholder="Search study materials, notes, PDFs..."
                className="pl-9"
              />
            </div>
            <select
              value={materialTopicFilter}
              onChange={(e) => setMaterialTopicFilter(e.target.value)}
              aria-label="Filter study materials by topic"
              className="h-10 rounded-md border border-[#E5E7EB] bg-white px-3 text-sm text-[#1F2937]"
            >
              <option value="all">All Topics</option>
              {materialTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>

          {filteredMaterials.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white p-10 text-center">
              <FolderOpen className="mx-auto mb-3 h-9 w-9 text-[#6B8F71]" />
              <h3 className="text-base font-semibold text-[#1F2937]">
                No Study Materials Available
              </h3>
              <p className="mt-1 text-sm text-[#6B7280]">
                Downloadable PDFs, slides, and notes will appear here when published.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredMaterials.map((item: ClassroomStudyMaterial) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge className="bg-[#EEF3EE] uppercase text-[#3B5941] hover:bg-[#EEF3EE]">
                        {item.fileType || "Resource"}
                      </Badge>
                      <span className="text-xs text-[#6B7280]">
                        {item.topic || "General"} · {formatBytes(item.fileSize)}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#1F2937]">{item.title}</h3>
                    {item.description && (
                      <p className="text-sm text-[#4B5563]">{item.description}</p>
                    )}
                    <p className="text-xs text-[#6B7280]">
                      Added {formatDate(item.createdAt)}
                      {item.uploadedBy?.name ? ` by ${item.uploadedBy.name}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-3">
                    <Button asChild size="sm" variant="outline">
                      <a href={item.fileUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4" />
                        View
                      </a>
                    </Button>
                    <Button
                      asChild
                      size="sm"
                      className="bg-[#6B8F71] text-white hover:bg-[#587A5E]"
                    >
                      <a href={item.fileUrl} download target="_blank" rel="noopener noreferrer">
                        <Download className="h-4 w-4" />
                        Download
                      </a>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* 5. DISCUSSIONS */}
        <TabsContent value="discussions">
          <ClassroomDiscussionsPanel courseId={courseId} role="student" />
        </TabsContent>

        {/* 6. ASSIGNMENTS */}
        <TabsContent value="assignments">
          <ClassroomAssignmentsPanel courseId={courseId} role="student" />
        </TabsContent>

        {/* 7. QUIZZES */}
        <TabsContent value="quizzes">
          <ClassroomQuizzesPanel courseId={courseId} role="student" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
