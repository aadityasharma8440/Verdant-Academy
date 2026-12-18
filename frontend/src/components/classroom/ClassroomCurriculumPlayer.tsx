"use client";

import { memo, useCallback, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Download,
  FileText,
  Film,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ClassroomVideoPlayer } from "@/components/classroom/ClassroomVideoPlayer";
import { cn } from "@/lib/utils";
import type { ClassroomRecordedClass, ClassroomStudyMaterial } from "@/types";

const MemoizedVideoPlayer = memo(ClassroomVideoPlayer);

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

function FormattedAiMessage({ text }: { text: string }) {
  const parts = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2 text-xs leading-relaxed sm:text-[13px]">
      {parts.map((part, idx) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const inner = part.slice(3, -3).replace(/^[a-zA-Z]+\n/, "");
          return (
            <pre
              key={idx}
              className="overflow-x-auto rounded-lg border border-[#374151] bg-[#1F2937] p-3 font-mono text-[11px] leading-relaxed text-[#F9FAF9]"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }
        if (!part.trim()) return null;
        return (
          <p key={idx} className="whitespace-pre-line">
            {part}
          </p>
        );
      })}
    </div>
  );
}

export interface CurriculumModuleGroup {
  moduleTitle: string;
  lessons: ClassroomRecordedClass[];
}

interface ClassroomCurriculumPlayerProps {
  courseId: string;
  courseTitle: string;
  modules: CurriculumModuleGroup[];
  orderedLessons: ClassroomRecordedClass[];
  activeLesson: ClassroomRecordedClass | null;
  completedIds: string[];
  studyMaterials: ClassroomStudyMaterial[];
  savedPositions: Record<string, number>;
  isTogglingLesson: boolean;
  onSelectLesson: (lessonId: string) => void;
  onToggleComplete: (lessonId: string) => void;
  onTimeUpdate: (lessonId: string, seconds: number) => void;
  onLessonEnded: (lessonId: string) => void;
  formatBytes: (bytes: number) => string;
}

export function ClassroomCurriculumPlayer({
  courseId,
  courseTitle,
  modules,
  orderedLessons,
  activeLesson,
  completedIds,
  studyMaterials,
  savedPositions,
  isTogglingLesson,
  onSelectLesson,
  onToggleComplete,
  onTimeUpdate,
  onLessonEnded,
  formatBytes,
}: ClassroomCurriculumPlayerProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedModules, setCollapsedModules] = useState<Record<string, boolean>>({});
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiMessagesByLesson, setAiMessagesByLesson] = useState<Record<string, ChatMessage[]>>({});
  const [isAskingAi, setIsAskingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const activeLessonId = activeLesson?.id || "";
  const [initialTimeMap] = useState<Record<string, number>>(() => ({ ...savedPositions }));
  const stableInitialTime = activeLessonId
    ? (initialTimeMap[activeLessonId] ?? savedPositions[activeLessonId] ?? 0)
    : 0;
  const aiMessages = useMemo(
    () => (activeLessonId ? aiMessagesByLesson[activeLessonId] ?? [] : []),
    [aiMessagesByLesson, activeLessonId]
  );

  const handleVideoTimeUpdate = useCallback(
    (sec: number) => {
      if (activeLessonId) onTimeUpdate(activeLessonId, sec);
    },
    [activeLessonId, onTimeUpdate]
  );

  const handleVideoEnded = useCallback(() => {
    if (activeLessonId) onLessonEnded(activeLessonId);
  }, [activeLessonId, onLessonEnded]);

  const handleAskAi = async (promptText?: string) => {
    const query = (promptText ?? aiQuestion).trim();
    if (!query || isAskingAi || !activeLesson) return;
    const targetLessonId = activeLesson.id;
    const priorHistory = aiMessagesByLesson[targetLessonId] ?? [];
    if (!promptText) setAiQuestion("");
    setAiError(null);
    setAiMessagesByLesson((prev) => ({
      ...prev,
      [targetLessonId]: [...(prev[targetLessonId] ?? []), { role: "user", text: query }],
    }));
    setIsAskingAi(true);
    try {
      const res = await fetch("/api/v1/ai/study-assistant", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          lessonId: activeLesson.id,
          courseTitle,
          moduleTitle: activeLesson.topic || "",
          lessonTitle: activeLesson.title,
          lessonDescription: activeLesson.description || "",
          history: priorHistory.slice(-8),
          question: query,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.message || "Failed to get AI Tutor response.");
      }
      setAiMessagesByLesson((prev) => ({
        ...prev,
        [targetLessonId]: [
          ...(prev[targetLessonId] ?? []),
          {
            role: "assistant",
            text: payload?.data?.answer || "No response generated.",
          },
        ],
      }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "AI Tutor request failed.";
      setAiError(msg);
      toast.error(msg);
    } finally {
      setIsAskingAi(false);
    }
  };

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return modules;
    return modules
      .map((mod) => ({
        ...mod,
        lessons: mod.lessons.filter(
          (l) =>
            l.title.toLowerCase().includes(q) ||
            l.description.toLowerCase().includes(q) ||
            mod.moduleTitle.toLowerCase().includes(q)
        ),
      }))
      .filter((mod) => mod.lessons.length > 0);
  }, [modules, searchQuery]);

  const currentIdx = activeLesson
    ? orderedLessons.findIndex((l) => l.id === activeLesson.id)
    : -1;
  const prevLesson = currentIdx > 0 ? orderedLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < orderedLessons.length - 1
      ? orderedLessons[currentIdx + 1]
      : null;

  const isCurrentCompleted = activeLesson
    ? completedIds.includes(activeLesson.id)
    : false;

  const lessonResources = useMemo(() => {
    if (!activeLesson || studyMaterials.length === 0) return [];
    const activeTopic = (activeLesson.topic || "").trim().toLowerCase();
    const topicMatched = activeTopic
      ? studyMaterials.filter(
          (m) => (m.topic || "").trim().toLowerCase() === activeTopic
        )
      : [];
    return topicMatched.length > 0 ? topicMatched : studyMaterials;
  }, [activeLesson, studyMaterials]);

  const toggleModule = (moduleTitle: string) => {
    setCollapsedModules((prev) => ({
      ...prev,
      [moduleTitle]: !prev[moduleTitle],
    }));
  };

  if (orderedLessons.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white p-12 text-center">
        <Film className="mx-auto mb-3 h-10 w-10 text-[#6B8F71]" />
        <h3 className="text-base font-semibold text-[#1F2937]">
          No Curriculum Lessons Available Yet
        </h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-[#6B7280]">
          Once your instructor publishes modules and recorded lessons, they will appear
          here in order.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Toolbar for Sidebar Collapse */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-[#6B7280]">
          <BookOpen className="h-4 w-4 text-[#6B8F71]" />
          <span>
            {modules.length} {modules.length === 1 ? "Module" : "Modules"} ·{" "}
            {orderedLessons.length}{" "}
            {orderedLessons.length === 1 ? "Lesson" : "Lessons"}
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSidebarOpen((open) => !open)}
          className="h-8 text-xs"
        >
          {sidebarOpen ? (
            <>
              <PanelLeftClose className="h-3.5 w-3.5" />
              Hide Curriculum
            </>
          ) : (
            <>
              <PanelLeftOpen className="h-3.5 w-3.5" />
              Show Curriculum
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Hierarchical Modules & Lessons */}
        {sidebarOpen && (
          <aside className="lg:col-span-4">
            <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
              <div className="border-b border-[#E5E7EB] p-3.5">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter modules or lessons..."
                    className="h-8 pl-8 text-xs"
                  />
                </div>
              </div>

              <div className="max-h-[600px] divide-y divide-[#E5E7EB] overflow-y-auto">
                {filteredModules.length === 0 ? (
                  <p className="p-6 text-center text-xs text-[#6B7280]">
                    No lessons match &ldquo;{searchQuery}&rdquo;.
                  </p>
                ) : (
                  filteredModules.map((mod, modIdx) => {
                    const isCollapsed = Boolean(collapsedModules[mod.moduleTitle]);
                    const modCompleted = mod.lessons.filter((l) =>
                      completedIds.includes(l.id)
                    ).length;

                    return (
                      <div key={mod.moduleTitle}>
                        <button
                          type="button"
                          onClick={() => toggleModule(mod.moduleTitle)}
                          className="flex w-full items-center justify-between gap-2 bg-[#F9FAF9] px-4 py-3 text-left transition-colors hover:bg-[#F3F4F6]"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B8F71]">
                              Module {modIdx + 1}
                            </p>
                            <p className="truncate text-sm font-semibold text-[#1F2937]">
                              {mod.moduleTitle}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#6B7280]">
                              {modCompleted}/{mod.lessons.length} completed
                            </p>
                          </div>
                          {isCollapsed ? (
                            <ChevronRight className="h-4 w-4 shrink-0 text-[#6B7280]" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0 text-[#6B7280]" />
                          )}
                        </button>

                        {!isCollapsed && (
                          <div className="divide-y divide-[#F3F4F6] border-t border-[#E5E7EB]">
                            {mod.lessons.map((lesson, lessonIdx) => {
                              const isCurrent = activeLesson?.id === lesson.id;
                              const isCompleted = completedIds.includes(lesson.id);

                              return (
                                <button
                                  key={lesson.id}
                                  type="button"
                                  onClick={() => onSelectLesson(lesson.id)}
                                  className={cn(
                                    "flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors",
                                    isCurrent
                                      ? "bg-[#EEF3EE] text-[#1F2937]"
                                      : "bg-white hover:bg-[#F9FAF9]"
                                  )}
                                >
                                  <span className="mt-0.5 shrink-0">
                                    {isCompleted ? (
                                      <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                                    ) : isCurrent ? (
                                      <PlayCircle className="h-4 w-4 text-[#6B8F71]" />
                                    ) : (
                                      <Circle className="h-4 w-4 text-[#9CA3AF]" />
                                    )}
                                  </span>

                                  <div className="min-w-0 flex-1">
                                    <p
                                      className={cn(
                                        "text-xs leading-snug",
                                        isCurrent
                                          ? "font-semibold text-[#1F2937]"
                                          : "font-medium text-[#374151]"
                                      )}
                                    >
                                      {lessonIdx + 1}. {lesson.title}
                                    </p>
                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#6B7280]">
                                      {lesson.duration && (
                                        <span className="inline-flex items-center gap-1">
                                          <Clock className="h-3 w-3" />
                                          {lesson.duration}
                                        </span>
                                      )}
                                      <span
                                        className={cn(
                                          isCompleted
                                            ? "text-[#16A34A]"
                                            : isCurrent
                                              ? "font-medium text-[#4B6B50]"
                                              : "text-[#6B7280]"
                                        )}
                                      >
                                        {isCompleted
                                          ? "Completed"
                                          : isCurrent
                                            ? "Current"
                                            : "Upcoming"}
                                      </span>
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </aside>
        )}

        {/* Center / Main Video Learning Workspace */}
        <div
          className={cn(
            "space-y-5",
            sidebarOpen ? "lg:col-span-8" : "lg:col-span-12"
          )}
        >
          {activeLesson && (
            <>
              {/* Video Player */}
              <MemoizedVideoPlayer
                videoUrl={activeLesson.videoUrl}
                videoProvider={activeLesson.videoProvider}
                thumbnail={activeLesson.thumbnail}
                title={activeLesson.title}
                initialTimeSeconds={stableInitialTime}
                onTimeUpdate={handleVideoTimeUpdate}
                onEnded={handleVideoEnded}
              />

              {/* Lesson Title, Description & Navigation Controls */}
              <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="bg-[#EEF3EE] text-[#3B5941] hover:bg-[#EEF3EE]">
                        {activeLesson.topic || "Course Module"}
                      </Badge>
                      {activeLesson.duration && (
                        <Badge variant="outline" className="gap-1 text-[#374151]">
                          <Clock className="h-3 w-3 text-[#6B8F71]" />
                          {activeLesson.duration}
                        </Badge>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-[#1F2937] sm:text-xl">
                      {activeLesson.title}
                    </h2>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant={isCurrentCompleted ? "outline" : "default"}
                    disabled={isTogglingLesson}
                    onClick={() => onToggleComplete(activeLesson.id)}
                    className={cn(
                      "shrink-0",
                      isCurrentCompleted
                        ? "border-[#16A34A]/40 bg-[#F0FDF4] text-[#16A34A] hover:bg-[#DCFCE7]"
                        : "bg-[#6B8F71] text-white hover:bg-[#587A5E]"
                    )}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isTogglingLesson
                      ? "Saving..."
                      : isCurrentCompleted
                        ? "Completed"
                        : "Mark as Complete"}
                  </Button>
                </div>

                {activeLesson.description && (
                  <p className="whitespace-pre-line text-sm leading-relaxed text-[#4B5563]">
                    {activeLesson.description}
                  </p>
                )}

                <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!prevLesson}
                    onClick={() => prevLesson && onSelectLesson(prevLesson.id)}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous Lesson
                  </Button>
                  <span className="hidden text-xs text-[#6B7280] sm:inline">
                    Lesson {currentIdx + 1} of {orderedLessons.length}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!nextLesson}
                    onClick={() => nextLesson && onSelectLesson(nextLesson.id)}
                  >
                    Next Lesson
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Lesson Resources */}
              {lessonResources.length > 0 && (
                <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-5">
                  <h3 className="text-sm font-semibold text-[#1F2937]">
                    Lesson Resources ({lessonResources.length})
                  </h3>
                  <div className="divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB]">
                    {lessonResources.map((res) => (
                      <div
                        key={res.id}
                        className="flex items-center justify-between gap-3 p-3.5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D5E1D7] bg-[#EEF3EE] text-[#6B8F71]">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#1F2937]">
                              {res.title}
                            </p>
                            <p className="text-xs text-[#6B7280]">
                              {(res.fileType || "File").toUpperCase()} ·{" "}
                              {formatBytes(res.fileSize)}
                            </p>
                          </div>
                        </div>
                        <Button asChild size="sm" variant="outline" className="shrink-0">
                          <a
                            href={res.fileUrl}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download
                          </a>
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Tutor for Current Lesson */}
              <div className="space-y-3.5 rounded-xl border border-[#D5E1D7] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF3EE] text-[#2F4835]">
                      <Sparkles className="h-4 w-4 text-[#6B8F71]" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[#1F2937]">
                        AI Tutor
                      </h3>
                      <p className="text-[11px] text-[#6B7280]">
                        Ask follow-ups in English, Hindi, or Hinglish for &ldquo;{activeLesson.title}&rdquo;
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      "Summarize this lesson",
                      "Explain in Hinglish",
                      "Give a code example",
                      "Practice questions",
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
                        {quickPrompt}
                      </Button>
                    ))}
                    {aiMessages.length > 0 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={isAskingAi}
                        onClick={() => {
                          setAiMessagesByLesson((prev) => ({
                            ...prev,
                            [activeLesson.id]: [],
                          }));
                          setAiError(null);
                        }}
                        className="h-7 text-xs text-[#6B7280]"
                      >
                        <RotateCcw className="mr-1 h-3 w-3" />
                        Clear
                      </Button>
                    )}
                  </div>
                </div>

                {aiError && (
                  <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626]">
                    {aiError}
                  </div>
                )}

                {aiMessages.length > 0 && (
                  <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
                    {aiMessages.map((msg, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "rounded-xl border p-3.5",
                          msg.role === "user"
                            ? "ml-6 border-[#D5E1D7] bg-[#EEF3EE] text-[#1F2937]"
                            : "mr-6 border-[#E5E7EB] bg-[#F9FAF9] text-[#374151]"
                        )}
                      >
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#6B8F71]">
                          {msg.role === "user" ? "You" : "AI Tutor"}
                        </p>
                        {msg.role === "assistant" ? (
                          <FormattedAiMessage text={msg.text} />
                        ) : (
                          <p className="whitespace-pre-line text-xs leading-relaxed sm:text-[13px]">
                            {msg.text}
                          </p>
                        )}
                      </div>
                    ))}
                    {isAskingAi && (
                      <div className="mr-6 flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAF9] p-3 text-xs text-[#6B7280]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6B8F71]" />
                        AI Tutor is preparing your answer...
                      </div>
                    )}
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
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleAskAi();
                      }
                    }}
                    placeholder={`Ask AI Tutor about "${activeLesson.title}" (English, Hindi, or Hinglish)...`}
                    rows={2}
                    className="text-sm"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[#6B7280]">
                      Press Enter to send · Shift+Enter for new line
                    </span>
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isAskingAi || !aiQuestion.trim()}
                      className="bg-[#6B8F71] text-white hover:bg-[#58785E]"
                    >
                      {isAskingAi ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {isAskingAi ? "Thinking..." : "Ask AI Tutor"}
                    </Button>
                  </div>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
