"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Database,
  FileCode2,
  FolderGit2,
  Heart,
  Layers,
  Layout,
  Play,
  Rocket,
  Server,
  ShoppingCart,
  Star,
  Terminal,
  Users,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CoursePreviewModal } from "@/components/modals/CoursePreviewModal";
import {
  PythonEditorPreview,
  WebBrowserPreview,
} from "@/components/landing/course-landing/CourseLandingVisuals";
import { useStore } from "@/context/StoreContext";
import { useCurrency } from "@/providers/CurrencyProvider";
import { FAQ_ITEMS } from "@/data/faq";
import type { Course, CourseTechItem, Lesson, Review } from "@/types";

export type CourseLandingVariant = "python" | "fullstack";

interface CourseLandingClientProps {
  variant: CourseLandingVariant;
  course: Course;
  reviews: Review[];
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "CC";
}

function getSkillIcon(index: number) {
  const icons = [Terminal, Code2, Layers, FileCode2, Wrench, BookOpen];
  const Icon = icons[index % icons.length];
  return <Icon className="h-4 w-4 text-[#6B8F71] dark:text-[#7FA886]" />;
}

function getPathStepIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes("front") || lower.includes("react") || lower.includes("ui") || lower.includes("html")) {
    return <Layout className="h-4 w-4 text-[#6B8F71] dark:text-[#7FA886]" />;
  }
  if (lower.includes("back") || lower.includes("node") || lower.includes("express") || lower.includes("api")) {
    return <Server className="h-4 w-4 text-[#6B8F71] dark:text-[#7FA886]" />;
  }
  if (lower.includes("data") || lower.includes("mongo") || lower.includes("sql")) {
    return <Database className="h-4 w-4 text-[#6B8F71] dark:text-[#7FA886]" />;
  }
  return <Rocket className="h-4 w-4 text-[#6B8F71] dark:text-[#7FA886]" />;
}

export function CourseLandingClient({
  variant,
  course,
  reviews,
}: CourseLandingClientProps) {
  const { formatPrice } = useCurrency();
  const {
    addToCart,
    isInCart,
    toggleWishlist,
    isWishlisted,
    openDrawer,
  } = useStore();

  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [enrolling, setEnrolling] = useState(false);

  const inCart = isInCart(course.id);
  const saved = isWishlisted(course.id);

  const techItems: CourseTechItem[] = useMemo(() => {
    if (!Array.isArray(course.techStack) || course.techStack.length === 0) {
      return [];
    }
    return course.techStack.map((item) =>
      typeof item === "string" ? { name: item } : item
    );
  }, [course.techStack]);

  const techNames = useMemo(() => techItems.map((t) => t.name), [techItems]);

  const safeOutcomes = Array.isArray(course.learningOutcomes)
    ? course.learningOutcomes.filter(Boolean)
    : [];
  const safeCurriculum = Array.isArray(course.curriculum)
    ? course.curriculum
    : [];
  const safePlanned = Array.isArray(course.plannedModules)
    ? course.plannedModules
    : [];
  const safeProjects = Array.isArray(course.projects) ? course.projects : [];
  const safeFaqs =
    Array.isArray(course.faqs) && course.faqs.length > 0
      ? course.faqs.map((f, idx) => ({
        id: `course-faq-${idx}`,
        question: f.question,
        answer: f.answer,
      }))
      : FAQ_ITEMS.slice(0, 5).map((f) => ({
        id: f.id,
        question: f.question,
        answer: f.answer,
      }));

  const learningPathSteps = useMemo(() => {
    if (techItems.length >= 2) {
      return techItems.slice(0, 4).map((t) => ({
        title: t.role || t.name,
        subtitle: t.role ? t.name : t.description || "",
      }));
    }
    return [];
  }, [techItems]);

  const handleEnroll = async () => {
    if (inCart) {
      openDrawer("cart");
      return;
    }
    try {
      setEnrolling(true);
      const ok = await addToCart(course.id, course.title, course);
      if (ok) {
        openDrawer("cart");
      }
    } finally {
      setEnrolling(false);
    }
  };

  const openLessonPreview = (lesson?: Lesson) => {
    setSelectedLesson(lesson ?? null);
    setPreviewOpen(true);
  };

  const displayPrice =
    course.price === 0 ? "Free" : formatPrice(course.price);

  const hasRatings = course.rating > 0 && course.reviewCount > 0;
  const hasStudents = course.studentsCount > 0;

  return (
    <div className="min-h-screen bg-[#F9FAF9] dark:bg-[#121519]">
      {/* 1. Hero Section */}
      <section className="border-b border-[#E5E7EB] bg-white dark:border-[#282E38] dark:bg-[#141920]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-[#EEF3EE] text-[#3B5941] border-[#D5E1D7] dark:bg-[#1A281F] dark:text-[#7FA886] dark:border-[#2E4436]">
                  {variant === "python"
                    ? "Python Programming"
                    : "Full-Stack Web Development"}
                </Badge>
                {course.categoryName && (
                  <span className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                    {course.categoryName}
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#1F2937] sm:text-4xl lg:text-5xl dark:text-[#F3F4F6]">
                {course.title}
              </h1>

              {(course.subtitle || course.description) && (
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#4B5563] sm:text-base dark:text-[#9CA3AF]">
                  {course.subtitle || course.description}
                </p>
              )}

              {/* Tech pills for Full-Stack variant */}
              {variant === "fullstack" && techNames.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {techNames.slice(0, 6).map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-[#F9FAF9] px-2.5 py-1 text-xs font-medium text-[#374151] dark:border-[#282E38] dark:bg-[#1A1E24] dark:text-[#D1D5DB]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              {/* Course Metadata */}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#4B5563] sm:text-sm dark:text-[#9CA3AF]">
                {course.level && (
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-[#6B8F71] dark:text-[#7FA886]" />
                    {course.level}
                  </span>
                )}
                {course.durationLabel && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#6B8F71] dark:text-[#7FA886]" />
                    {course.durationLabel}
                  </span>
                )}
                {course.lessonsCount > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-[#6B8F71] dark:text-[#7FA886]" />
                    {course.lessonsCount}{" "}
                    {course.lessonsCount === 1 ? "lesson" : "lessons"}
                  </span>
                )}
                {hasRatings && (
                  <span className="inline-flex items-center gap-1 text-[#1F2937] dark:text-[#F3F4F6]">
                    <Star className="h-4 w-4 fill-[#EAB308] text-[#EAB308]" />
                    {course.rating.toFixed(1)}
                    <span className="font-normal text-[#6B7280] dark:text-[#9CA3AF]">
                      ({course.reviewCount})
                    </span>
                  </span>
                )}
              </div>

              {/* Price + CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  size="lg"
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="bg-[#6B8F71] text-white shadow-sm hover:bg-[#58785E]"
                >
                  {inCart ? (
                    <>
                      <ShoppingCart className="h-4 w-4" />
                      Go to Cart
                    </>
                  ) : (
                    <>
                      Enroll Now — {displayPrice}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={() => openLessonPreview()}
                  className="border-[#E5E7EB] bg-white text-[#1F2937] hover:bg-[#F9FAF9] dark:border-[#282E38] dark:bg-[#1A1E24] dark:text-[#F3F4F6] dark:hover:bg-[#232933]"
                >
                  <Play className="h-4 w-4 text-[#6B8F71] dark:text-[#7FA886]" />
                  Preview Course
                </Button>

                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  onClick={() => toggleWishlist(course.id, course.title, course)}
                  aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                  className="h-11 w-11 border-[#E5E7EB] bg-white dark:border-[#282E38] dark:bg-[#1A1E24]"
                >
                  <Heart
                    className={`h-4 w-4 ${saved
                      ? "fill-[#EF4444] text-[#EF4444]"
                      : "text-[#6B7280] dark:text-[#9CA3AF]"
                      }`}
                  />
                </Button>
              </div>
            </div>

            {/* Right Visual */}
            <div className="lg:col-span-6">
              {variant === "python" ? (
                <PythonEditorPreview courseTitle={course.title} />
              ) : (
                <WebBrowserPreview
                  courseTitle={course.title}
                  techNames={techNames}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {/* 2. Distinct Section per Course */}
        {variant === "python" && safeOutcomes.length > 0 && (
          <section aria-labelledby="skills-heading">
            <h2
              id="skills-heading"
              className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-[#F3F4F6]"
            >
              Skills you&apos;ll learn
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {safeOutcomes.map((skill, idx) => (
                <div
                  key={`${skill}-${idx}`}
                  className="flex items-start gap-3 rounded-[12px] border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#D5E1D7] dark:border-[#282E38] dark:bg-[#1A1E24] dark:hover:border-[#2E4436]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#D5E1D7] bg-[#EEF3EE] dark:border-[#2E4436] dark:bg-[#1A281F]">
                    {getSkillIcon(idx)}
                  </span>
                  <p className="text-sm font-medium leading-relaxed text-[#1F2937] dark:text-[#E5E7EB]">
                    {skill}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {variant === "fullstack" && learningPathSteps.length > 0 && (
          <section aria-labelledby="learning-path-heading">
            <h2
              id="learning-path-heading"
              className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-[#F3F4F6]"
            >
              Learning path
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {learningPathSteps.map((step, idx) => (
                <div
                  key={`${step.title}-${idx}`}
                  className="relative flex flex-col items-start rounded-[12px] border border-[#E5E7EB] bg-white p-5 dark:border-[#282E38] dark:bg-[#1A1E24]"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#D5E1D7] bg-[#EEF3EE] dark:border-[#2E4436] dark:bg-[#1A281F]">
                      {getPathStepIcon(`${step.title} ${step.subtitle}`)}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#6B8F71] dark:text-[#7FA886]">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-[#1F2937] dark:text-[#F3F4F6]">
                    {step.title}
                  </h3>
                  {step.subtitle && (
                    <p className="mt-1 text-xs leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
                      {step.subtitle}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 3. Course Curriculum */}
        {(safeCurriculum.length > 0 || safePlanned.length > 0) && (
          <section aria-labelledby="curriculum-heading">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2
                  id="curriculum-heading"
                  className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-[#F3F4F6]"
                >
                  Course curriculum
                </h2>
                <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                  Structured modules loaded directly from the live course syllabus.
                </p>
              </div>
              <Link
                href="/courses"
                className="text-xs font-semibold text-[#6B8F71] hover:underline dark:text-[#7FA886]"
              >
                Full course details →
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {safeCurriculum.map((section, idx) => (
                <div
                  key={section.id || `sec-${idx}`}
                  className="rounded-[12px] border border-[#E5E7EB] bg-white p-5 dark:border-[#282E38] dark:bg-[#1A1E24]"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#6B8F71] text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#1F2937] dark:text-[#F3F4F6]">
                          {section.title}
                        </h3>
                        <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                          {section.lessons.length}{" "}
                          {section.lessons.length === 1 ? "lesson" : "lessons"}
                        </span>
                      </div>

                      {section.lessons.length > 0 && (
                        <ul className="mt-3 divide-y divide-[#F3F4F6] dark:divide-[#282E38]">
                          {section.lessons.map((lesson) => (
                            <li
                              key={lesson.id}
                              className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs"
                            >
                              <div className="flex items-center gap-2 text-[#374151] dark:text-[#D1D5DB]">
                                <Play className="h-3.5 w-3.5 text-[#6B8F71] dark:text-[#7FA886]" />
                                <span>{lesson.title}</span>
                                {lesson.isFreePreview && (
                                  <button
                                    type="button"
                                    onClick={() => openLessonPreview(lesson)}
                                    className="rounded-full bg-[#EEF3EE] px-2 py-0.5 text-[10px] font-semibold text-[#3B5941] hover:underline dark:bg-[#1A281F] dark:text-[#7FA886]"
                                  >
                                    Free preview
                                  </button>
                                )}
                              </div>
                              {lesson.duration && (
                                <span className="text-[#6B7280] dark:text-[#9CA3AF]">
                                  {lesson.duration}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {safeCurriculum.length === 0 &&
                safePlanned.map((mod, idx) => (
                  <div
                    key={`${mod.title}-${idx}`}
                    className="rounded-[12px] border border-[#E5E7EB] bg-white p-5 dark:border-[#282E38] dark:bg-[#1A1E24]"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#6B8F71] text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-[#1F2937] dark:text-[#F3F4F6]">
                          {mod.title}
                        </h3>
                        {mod.objective && (
                          <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                            {mod.objective}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* 4. Practical / Hands-on Projects (strictly from backend) */}
        {safeProjects.length > 0 && (
          <section aria-labelledby="projects-heading">
            <h2
              id="projects-heading"
              className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-[#F3F4F6]"
            >
              {variant === "python" ? "Hands-on projects" : "Featured projects"}
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {safeProjects.map((project, idx) => (
                <article
                  key={`${project.title}-${idx}`}
                  className="flex flex-col rounded-[12px] border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#D5E1D7] dark:border-[#282E38] dark:bg-[#1A1E24] dark:hover:border-[#2E4436]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#D5E1D7] bg-[#EEF3EE] text-[#6B8F71] dark:border-[#2E4436] dark:bg-[#1A281F] dark:text-[#7FA886]">
                    <FolderGit2 className="h-4 w-4" />
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[#1F2937] dark:text-[#F3F4F6]">
                    {project.title}
                  </h3>
                  {project.description && (
                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
                      {project.description}
                    </p>
                  )}
                  {Array.isArray(project.technologies) &&
                    project.technologies.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-medium text-[#374151] dark:bg-[#222730] dark:text-[#D1D5DB]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 5. Instructor Profile (strictly from backend) */}
        <section
          aria-labelledby="instructor-heading"
          className="rounded-[12px] border border-[#E5E7EB] bg-white p-6 sm:p-8 dark:border-[#282E38] dark:bg-[#1A1E24]"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6B8F71] dark:text-[#7FA886]">
            Your instructor
          </p>
          <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
            {course.instructorImage ? (
              <img
                src={course.instructorImage}
                alt={course.instructorName}
                className="h-16 w-16 shrink-0 rounded-full border border-[#E5E7EB] object-cover dark:border-[#282E38]"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#D5E1D7] bg-[#EEF3EE] text-lg font-bold text-[#3B5941] dark:border-[#2E4436] dark:bg-[#1A281F] dark:text-[#7FA886]"
              >
                {getInitials(course.instructorName)}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="instructor-heading"
                  className="text-lg font-bold text-[#1F2937] dark:text-[#F3F4F6]"
                >
                  {course.instructorName}
                </h2>
                {course.instructorTitle && (
                  <span className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                    • {course.instructorTitle}
                  </span>
                )}
              </div>

              {course.instructorBio && (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                  {course.instructorBio}
                </p>
              )}

              {(hasRatings || hasStudents) && (
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  {hasRatings && (
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-[#EAB308] text-[#EAB308]" />
                      {course.rating.toFixed(1)} rating
                    </span>
                  )}
                  {hasStudents && (
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-[#6B8F71]" />
                      {course.studentsCount}{" "}
                      {course.studentsCount === 1 ? "learner" : "learners"}
                    </span>
                  )}
                </div>
              )}
            </div>

            {course.instructorSlug && (
              <Link
                href={`/instructors/${course.instructorSlug}`}
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#6B8F71] hover:underline dark:text-[#7FA886]"
              >
                View profile
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </section>

        {/* 6. Student Reviews (strictly from backend) */}
        <section aria-labelledby="reviews-heading">
          <h2
            id="reviews-heading"
            className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-[#F3F4F6]"
          >
            What learners are saying
          </h2>

          {reviews.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.slice(0, 6).map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col rounded-[12px] border border-[#E5E7EB] bg-white p-5 dark:border-[#282E38] dark:bg-[#1A1E24]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF3EE] text-xs font-bold text-[#3B5941] dark:bg-[#1A281F] dark:text-[#7FA886]">
                      {getInitials(review.studentName)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1F2937] dark:text-[#F3F4F6]">
                        {review.studentName}
                      </p>
                      <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                        {review.date}
                      </p>
                    </div>
                  </div>
                  <div
                    className="mt-3 flex items-center gap-0.5"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${i < Math.round(review.rating)
                          ? "fill-[#EAB308] text-[#EAB308]"
                          : "text-[#D1D5DB] dark:text-[#374151]"
                          }`}
                      />
                    ))}
                  </div>
                  <p className="mt-2.5 flex-1 text-xs leading-relaxed text-[#4B5563] dark:text-[#D1D5DB]">
                    {review.comment}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2.5 rounded-[12px] border border-[#E5E7EB] bg-white p-5 text-sm text-[#6B7280] dark:border-[#282E38] dark:bg-[#1A1E24] dark:text-[#9CA3AF]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6B8F71]" />
              <span>
                No learner reviews have been published for this course yet.
              </span>
            </div>
          )}
        </section>

        {/* 7. FAQ Section */}
        {safeFaqs.length > 0 && (
          <section aria-labelledby="faq-heading">
            <h2
              id="faq-heading"
              className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-[#F3F4F6]"
            >
              Frequently asked questions
            </h2>
            <Accordion type="single" collapsible className="mt-5 space-y-2.5">
              {safeFaqs.map((faq) => (
                <AccordionItem
                  key={faq.id}
                  value={faq.id}
                  className="rounded-[12px] border border-[#E5E7EB] bg-white px-5 dark:border-[#282E38] dark:bg-[#1A1E24]"
                >
                  <AccordionTrigger className="text-left text-sm font-medium text-[#1F2937] dark:text-[#F3F4F6]">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        )}
      </div>

      {/* Course Preview Modal */}
      <CoursePreviewModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        course={course}
        selectedLesson={selectedLesson}
      />
    </div>
  );
}
