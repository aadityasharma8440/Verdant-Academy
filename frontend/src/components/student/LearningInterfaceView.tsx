"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Download,
  FileText,
  MessageSquare,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { ClassroomVideoPlayer } from "@/components/classroom/ClassroomVideoPlayer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStudent } from "@/providers/StudentProvider";
import { calculateCourseProgressPercent } from "@/lib/services/student.service";
import { cn } from "@/lib/utils";
import type { Course, Lesson } from "@/types";

interface LearningInterfaceViewProps {
  course: Course;
}

export function LearningInterfaceView({ course }: LearningInterfaceViewProps) {
  const {
    enrollments,
    notes,
    questions,
    toggleLessonComplete,
    refreshCourseProgress,
    setActiveLesson,
    addNote,
    deleteNote,
    addQuestion,
  } = useStudent();

  const [isTogglingLesson, setIsTogglingLesson] = useState(false);
  const [progressSyncError, setProgressSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!/^[0-9a-fA-F]{24}$/.test(course.id)) return;
    let active = true;
    refreshCourseProgress(course.id)
      .then(() => {
        if (active) setProgressSyncError(null);
      })
      .catch((err) => {
        if (active) {
          setProgressSyncError(
            err instanceof Error ? err.message : "Failed to load saved progress."
          );
        }
      });
    return () => {
      active = false;
    };
  }, [course.id, refreshCourseProgress]);

  const enrollment = enrollments.find((e) => e.courseId === course.id);
  const completedIds = enrollment?.completedLessonIds ?? [];

  const allLessons: { lesson: Lesson; sectionId: string; sectionTitle: string }[] =
    useMemo(
      () =>
        course.curriculum.flatMap((sec) =>
          sec.lessons.map((lesson) => ({
            lesson,
            sectionId: sec.id,
            sectionTitle: sec.title,
          }))
        ),
      [course.curriculum]
    );

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    enrollment?.currentLessonId ?? allLessons[0]?.lesson.id ?? ""
  );
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [currentTimeSeconds, setCurrentTimeSeconds] = useState(0);
  const [savedPositions, setSavedPositions] = useState<Record<string, number>>({});
  const [seekRequest, setSeekRequest] = useState<{ seconds: number; nonce: number } | null>(null);
  const lastSavedSecRef = useRef<Record<string, number>>({});
  const [noteInput, setNoteInput] = useState("");
  const [questionInput, setQuestionInput] = useState("");
  const [dbNotes, setDbNotes] = useState<
    {
      id: string;
      courseId: string;
      lessonId: string;
      lessonTitle: string;
      content: string;
      timestampSeconds: number;
      isBookmark: boolean;
      createdAt: string;
    }[]
  >([]);
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiMessages, setAiMessages] = useState<
    { role: "user" | "assistant"; text: string }[]
  >([]);
  const [isAskingAi, setIsAskingAi] = useState(false);

  const handleAskAi = async (promptText?: string) => {
    const query = (promptText ?? aiQuestion).trim();
    if (!query || isAskingAi) return;
    if (!promptText) setAiQuestion("");
    setAiMessages((prev) => [...prev, { role: "user", text: query }]);
    setIsAskingAi(true);
    try {
      const res = await fetch("/api/v1/ai/study-assistant", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseTitle: course.title,
          lessonTitle: currentLesson?.title || course.title,
          lessonDescription: currentLesson?.description || "",
          question: query,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.message || "Failed to get AI response");
      }
      setAiMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: payload?.data?.answer || "No response generated.",
        },
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI Tutor request failed");
    } finally {
      setIsAskingAi(false);
    }
  };

  const isDynamicCourse = /^[0-9a-fA-F]{24}$/.test(course.id);

  useEffect(() => {
    if (!isDynamicCourse) return;
    let active = true;
    fetch(`/api/v1/notes/course/${encodeURIComponent(course.id)}`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !Array.isArray(payload?.data?.notes)) return;
        setDbNotes(payload.data.notes);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [course.id, isDynamicCourse]);

  useEffect(() => {
    if (!/^[0-9a-fA-F]{24}$/.test(course.id)) return;
    let active = true;
    fetch(`/api/v1/progress/course/${encodeURIComponent(course.id)}`, {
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
  }, [course.id]);

  const persistLessonPosition = useCallback(
    (lessonId: string, seconds: number) => {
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
    },
    []
  );

  const currentIdx = Math.max(
    0,
    allLessons.findIndex((item) => item.lesson.id === selectedLessonId)
  );
  const currentEntry = allLessons[currentIdx] ?? allLessons[0];
  const currentLesson = currentEntry?.lesson;

  const progressPercent = enrollment
    ? calculateCourseProgressPercent(course, enrollment)
    : 0;

  const isCurrentCompleted = currentLesson
    ? completedIds.includes(currentLesson.id)
    : false;

  const selectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setActiveLesson(course.id, lessonId);
    setCurrentTimeSeconds(savedPositions[lessonId] ?? 0);
  };

  const formatTimestamp = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleSaveNote = async (e: React.FormEvent, isBookmark = false) => {
    e.preventDefault();
    if (!currentLesson) return;
    const content = isBookmark
      ? noteInput.trim() || `Bookmarked at ${formatTimestamp(currentTimeSeconds)}`
      : noteInput.trim();
    if (!content) return;

    if (isDynamicCourse && /^[0-9a-fA-F]{24}$/.test(currentLesson.id)) {
      setIsSavingNote(true);
      try {
        const res = await fetch("/api/v1/notes", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseId: course.id,
            lessonId: currentLesson.id,
            lessonTitle: currentLesson.title,
            content,
            timestampSeconds: currentTimeSeconds,
            isBookmark,
          }),
        });
        const payload = await res.json();
        if (!res.ok) throw new Error(payload?.message || "Failed to save note");
        if (payload?.data?.note) {
          setDbNotes((prev) => [payload.data.note, ...prev]);
        }
        setNoteInput("");
        toast.success(
          isBookmark
            ? `Bookmarked at ${formatTimestamp(currentTimeSeconds)}`
            : "Timestamped note saved"
        );
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to save note");
      } finally {
        setIsSavingNote(false);
      }
      return;
    }

    addNote(course.id, currentLesson.id, currentLesson.title, content);
    setNoteInput("");
  };

  const handleDeleteNote = async (noteId: string) => {
    if (isDynamicCourse && /^[0-9a-fA-F]{24}$/.test(noteId)) {
      try {
        const res = await fetch(`/api/v1/notes/${encodeURIComponent(noteId)}`, {
          method: "DELETE",
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to delete note");
        setDbNotes((prev) => prev.filter((n) => n.id !== noteId));
        toast.success("Note deleted");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to delete note");
      }
      return;
    }
    deleteNote(noteId);
  };

  const handleJumpToTimestamp = (lessonId: string, seconds: number) => {
    if (lessonId && lessonId !== selectedLessonId) {
      selectLesson(lessonId);
    }
    setSeekRequest((prev) => ({ seconds, nonce: (prev?.nonce ?? 0) + 1 }));
  };

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLesson || !questionInput.trim()) return;
    addQuestion(course.id, currentLesson.id, questionInput);
    setQuestionInput("");
  };

  const courseNotes = isDynamicCourse
    ? dbNotes
    : notes
        .filter((n) => n.courseId === course.id)
        .map((n) => ({ ...n, timestampSeconds: 0, isBookmark: false }));
  const courseQuestions = questions.filter((q) => q.courseId === course.id);

  const lessonResources = currentLesson?.resources ?? [];

  return (
    <div className="space-y-6">
      {progressSyncError && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
          <span>Unable to sync saved progress: {progressSyncError}</span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-7 bg-white text-xs"
            onClick={() => {
              setProgressSyncError(null);
              void refreshCourseProgress(course.id).catch((err) =>
                setProgressSyncError(
                  err instanceof Error ? err.message : "Failed to load saved progress."
                )
              );
            }}
          >
            Retry Sync
          </Button>
        </div>
      )}
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E5E7EB] bg-white px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link href="/student/my-learning">
              <ArrowLeft className="h-4 w-4" />
              My Learning
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/student/classroom/${course.id}`}>Classroom</Link>
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-[#1F2937] sm:text-base">
              {course.title}
            </h1>
            <p className="text-xs text-[#6B7280]">
              {completedIds.length} of {allLessons.length} lessons completed ({progressPercent}%)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden w-36 items-center gap-2 sm:flex">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E5E7EB]">
              <div
                className="h-full rounded-full bg-[#6B8F71] transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-[#374151]">
              {progressPercent}%
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSidebarVisible((v) => !v)}
          >
            {sidebarVisible ? (
              <>
                <PanelRightClose className="h-4 w-4" />
                <span className="hidden md:inline">Hide Curriculum</span>
              </>
            ) : (
              <>
                <PanelRightOpen className="h-4 w-4" />
                <span className="hidden md:inline">Show Curriculum</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left / Main Area */}
        <div
          className={cn(
            "space-y-6",
            sidebarVisible ? "lg:col-span-8" : "lg:col-span-12"
          )}
        >
          {/* Real Video Player */}
          <div className="overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-[#1F2937] shadow-sm">
            <ClassroomVideoPlayer
              videoUrl={currentLesson?.videoUrl ?? ""}
              videoProvider={currentLesson?.videoProvider}
              thumbnail={course.thumbnail}
              title={currentLesson?.title ?? course.title}
              initialTimeSeconds={
                currentLesson ? (savedPositions[currentLesson.id] ?? 0) : 0
              }
              seekRequest={seekRequest}
              onTimeUpdate={(seconds) => {
                setCurrentTimeSeconds(seconds);
                if (currentLesson) {
                  setSavedPositions((prev) => ({
                    ...prev,
                    [currentLesson.id]: seconds,
                  }));
                  persistLessonPosition(currentLesson.id, seconds);
                }
              }}
              onEnded={() => {
                if (currentLesson && !isCurrentCompleted) {
                  void toggleLessonComplete(course.id, currentLesson.id);
                }
              }}
            />
          </div>

          {/* Lesson Header & Navigation Controls */}
          <div className="flex flex-col gap-4 rounded-[12px] border border-[#E5E7EB] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#1F2937]">
                {currentLesson?.title}
              </h2>
              <p className="text-sm text-[#6B7280]">
                {currentLesson?.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentIdx <= 0}
                onClick={() => {
                  const prev = allLessons[currentIdx - 1];
                  if (prev) selectLesson(prev.lesson.id);
                }}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              <Button
                type="button"
                variant={isCurrentCompleted ? "secondary" : "default"}
                size="sm"
                disabled={isTogglingLesson || !currentLesson}
                onClick={async () => {
                  if (!currentLesson || isTogglingLesson) return;
                  setIsTogglingLesson(true);
                  try {
                    await toggleLessonComplete(course.id, currentLesson.id);
                    setProgressSyncError(null);
                  } catch (err) {
                    setProgressSyncError(
                      err instanceof Error ? err.message : "Failed to save progress."
                    );
                  } finally {
                    setIsTogglingLesson(false);
                  }
                }}
              >
                <CheckCircle2
                  className={cn(
                    "h-4 w-4",
                    isCurrentCompleted && "text-[#16A34A]"
                  )}
                />
                {isTogglingLesson
                  ? "Saving..."
                  : isCurrentCompleted
                    ? "Completed"
                    : "Mark as Complete"}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentIdx >= allLessons.length - 1}
                onClick={() => {
                  const next = allLessons[currentIdx + 1];
                  if (next) selectLesson(next.lesson.id);
                }}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Below Video Tabs: Overview, Notes, Resources, Q&A */}
          <div className="rounded-[12px] border border-[#E5E7EB] bg-white p-6">
            <Tabs defaultValue="overview">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="notes">
                  Notes ({courseNotes.length})
                </TabsTrigger>
                <TabsTrigger value="resources">
                  Resources ({lessonResources.length})
                </TabsTrigger>
                <TabsTrigger value="qa">
                  Q&amp;A ({courseQuestions.length})
                </TabsTrigger>
                <TabsTrigger value="ai" className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#6B8F71]" />
                  AI Tutor
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4 pt-2">
                <div>
                  <h3 className="text-base font-semibold text-[#1F2937]">
                    About This Course
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">
                    {course.description}
                  </p>
                </div>
                <div className="rounded-[10px] border border-[#E5E7EB] bg-[#F9FAF9] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                    Key Learning Outcomes
                  </p>
                  <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {course.learningOutcomes.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-[#374151]"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B8F71]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </TabsContent>

              <TabsContent value="notes" className="space-y-5 pt-2">
                <form onSubmit={(e) => void handleSaveNote(e, false)} className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#6B7280]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#374151]">
                      <Clock className="h-3.5 w-3.5 text-[#6B8F71]" />
                      Current timestamp: {formatTimestamp(currentTimeSeconds)}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSavingNote || !currentLesson}
                      onClick={(e) => void handleSaveNote(e, true)}
                      className="h-7 text-xs"
                    >
                      <Bookmark className="h-3.5 w-3.5 text-[#6B8F71]" />
                      Bookmark {formatTimestamp(currentTimeSeconds)}
                    </Button>
                  </div>
                  <Textarea
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder={`Write a timestamped study note for "${currentLesson?.title}"...`}
                    rows={3}
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isSavingNote || !noteInput.trim()}
                    >
                      <Plus className="h-4 w-4" />
                      Save Note at {formatTimestamp(currentTimeSeconds)}
                    </Button>
                  </div>
                </form>

                {courseNotes.length === 0 ? (
                  <p className="rounded-[8px] border border-dashed border-[#E5E7EB] p-5 text-center text-sm text-[#6B7280]">
                    No notes or bookmarks yet for this course. Capture key takeaways above.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {courseNotes.map((note) => (
                      <div
                        key={note.id}
                        className="flex items-start justify-between gap-3 rounded-[10px] border border-[#E5E7EB] bg-[#F9FAF9] p-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleJumpToTimestamp(
                                  note.lessonId,
                                  note.timestampSeconds || 0
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-[6px] border border-[#D5E1D7] bg-[#EEF3EE] px-2 py-0.5 text-[11px] font-semibold text-[#3B5941] hover:bg-[#DDE9DE]"
                            >
                              {note.isBookmark ? (
                                <Bookmark className="h-3 w-3" />
                              ) : (
                                <Clock className="h-3 w-3" />
                              )}
                              {formatTimestamp(note.timestampSeconds || 0)}
                            </button>
                            <span className="text-xs font-semibold text-[#6B8F71]">
                              {note.lessonTitle}
                            </span>
                            <span className="text-xs text-[#6B7280]">
                              · {new Date(note.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-[#1F2937]">
                            {note.content}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDeleteNote(note.id)}
                          aria-label="Delete note"
                          className="rounded-[6px] p-1.5 text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="resources" className="space-y-3 pt-2">
                {lessonResources.length === 0 ? (
                  <p className="rounded-[8px] border border-dashed border-[#E5E7EB] p-5 text-center text-sm text-[#6B7280]">
                    No downloadable study materials attached to this course yet.
                  </p>
                ) : (
                  lessonResources.map((res, idx) => (
                    <div
                      key={res.id || `${res.title}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-[10px] border border-[#E5E7EB] bg-[#F9FAF9] p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#D5E1D7] bg-[#EEF3EE] text-[#6B8F71]">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#1F2937]">
                            {res.title}
                          </p>
                          <p className="text-xs text-[#6B7280]">
                            {(res.fileType || "file").toUpperCase()}
                            {res.fileSize
                              ? ` · ${(res.fileSize / (1024 * 1024)).toFixed(2)} MB`
                              : ""}
                          </p>
                        </div>
                      </div>
                      <Button asChild variant="outline" size="sm">
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                        >
                          <Download className="h-4 w-4" />
                          Download
                        </a>
                      </Button>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="qa" className="space-y-5 pt-2">
                <form onSubmit={handleAskQuestion} className="space-y-3">
                  <Textarea
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    placeholder="Ask a question about this lesson..."
                    rows={3}
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={!questionInput.trim()}
                    >
                      <MessageSquare className="h-4 w-4" />
                      Post Question
                    </Button>
                  </div>
                </form>

                {courseQuestions.length === 0 ? (
                  <p className="rounded-[8px] border border-dashed border-[#E5E7EB] p-5 text-center text-sm text-[#6B7280]">
                    No questions yet. Start a discussion above.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {courseQuestions.map((q) => (
                      <div
                        key={q.id}
                        className="space-y-2 rounded-[10px] border border-[#E5E7EB] bg-[#F9FAF9] p-4"
                      >
                        <div className="flex items-center gap-2.5">
                          <Image
                            src={q.authorAvatar}
                            alt={q.authorName}
                            width={28}
                            height={28}
                            className="h-7 w-7 rounded-full border border-[#E5E7EB] object-cover"
                          />
                          <span className="text-xs font-semibold text-[#1F2937]">
                            {q.authorName}
                          </span>
                          <span className="text-xs text-[#6B7280]">
                            · {q.createdAt}
                          </span>
                        </div>
                        <p className="text-sm text-[#1F2937]">{q.question}</p>
                        {q.answer && (
                          <div className="rounded-[8px] border border-[#D5E1D7] bg-[#EEF3EE] p-3 text-xs text-[#374151]">
                            <span className="font-semibold text-[#3B5941]">
                              Instructor Reply:{" "}
                            </span>
                            {q.answer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="ai" className="space-y-4 pt-2">
                <div className="flex flex-wrap gap-2">
                  {[
                    "Summarize this lesson",
                    "Give me a real-world example",
                    "Quiz me on this topic",
                  ].map((quickPrompt) => (
                    <Button
                      key={quickPrompt}
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isAskingAi}
                      onClick={() => void handleAskAi(quickPrompt)}
                      className="h-7 text-xs"
                    >
                      <Sparkles className="h-3 w-3 text-[#6B8F71]" />
                      {quickPrompt}
                    </Button>
                  ))}
                </div>

                {aiMessages.length === 0 ? (
                  <p className="rounded-[8px] border border-dashed border-[#E5E7EB] p-5 text-center text-sm text-[#6B7280]">
                    Ask anything about &ldquo;{currentLesson?.title || course.title}&rdquo; and get instant help.
                  </p>
                ) : (
                  <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
                    {aiMessages.map((msg, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "rounded-[10px] border p-3.5 text-sm whitespace-pre-line",
                          msg.role === "user"
                            ? "ml-6 border-[#D5E1D7] bg-[#EEF3EE] text-[#1F2937]"
                            : "mr-6 border-[#E5E7EB] bg-[#F9FAF9] text-[#374151]"
                        )}
                      >
                        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#6B8F71]">
                          {msg.role === "user" ? "You" : "AI Study Assistant"}
                        </p>
                        {msg.text}
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleAskAi();
                  }}
                  className="space-y-2"
                >
                  <Textarea
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    placeholder={`Ask AI Tutor about "${currentLesson?.title || course.title}"...`}
                    rows={2}
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isAskingAi || !aiQuestion.trim()}
                    >
                      <Sparkles className="h-4 w-4" />
                      {isAskingAi ? "Thinking..." : "Ask AI Tutor"}
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Right Sidebar: Expandable Course Curriculum */}
        {sidebarVisible && (
          <aside className="lg:col-span-4">
            <div className="sticky top-20 rounded-[12px] border border-[#E5E7EB] bg-white p-5">
              <div className="mb-4 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#1F2937]">
                  Course Curriculum
                </h2>
                <span className="text-xs font-medium text-[#6B8F71]">
                  {completedIds.length}/{allLessons.length} done
                </span>
              </div>

              <Accordion
                type="multiple"
                defaultValue={course.curriculum.map((s) => s.id)}
                className="space-y-2.5"
              >
                {course.curriculum.map((section) => (
                  <AccordionItem
                    key={section.id}
                    value={section.id}
                    className="px-3.5"
                  >
                    <AccordionTrigger className="py-3 text-sm">
                      {section.title}
                    </AccordionTrigger>
                    <AccordionContent className="pb-3">
                      <ul className="space-y-1.5">
                        {section.lessons.map((lesson) => {
                          const isDone = completedIds.includes(lesson.id);
                          const isCurrent = currentLesson?.id === lesson.id;
                          return (
                            <li key={lesson.id}>
                              <button
                                type="button"
                                onClick={() => selectLesson(lesson.id)}
                                className={cn(
                                  "flex w-full items-start justify-between gap-2.5 rounded-[8px] border p-2.5 text-left transition-colors",
                                  isCurrent
                                    ? "border-[#6B8F71] bg-[#EEF3EE]"
                                    : "border-transparent hover:bg-[#F9FAF9]"
                                )}
                              >
                                <span className="flex items-start gap-2">
                                  {isDone ? (
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                                  ) : (
                                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#9CA3AF]" />
                                  )}
                                  <span
                                    className={cn(
                                      "text-xs font-medium leading-snug",
                                      isCurrent
                                        ? "text-[#1F2937] font-semibold"
                                        : "text-[#374151]"
                                    )}
                                  >
                                    {lesson.title}
                                  </span>
                                </span>
                                <span className="shrink-0 text-[11px] text-[#6B7280]">
                                  {lesson.duration}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

