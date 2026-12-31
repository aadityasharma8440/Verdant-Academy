import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { CourseDetailClient } from "@/components/landing/courses/CourseDetailClient";
import {
  fetchCourseReviewsApi,
  getAllCourses,
  getCourseBySlugAsync,
  getCourseDetailPath,
  getRelatedCoursesAsync,
} from "@/lib/services/course.service";
import { getInstructorBySlug } from "@/lib/services/instructor.service";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllCourses().map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const decoded = decodeURIComponent(rawSlug || "").trim();
  const normalized = decoded.toLowerCase().replace(/[\s_]+/g, "-");
  const course =
    (await getCourseBySlugAsync(normalized)) ||
    (await getCourseBySlugAsync(decoded)) ||
    (await getCourseBySlugAsync(rawSlug));
  if (!course) return { title: "Course Not Found" };

  return {
    title: course.title,
    description: course.subtitle,
    openGraph: {
      title: `${course.title} | CoreCraft`,
      description: course.subtitle,
      type: "article",
    },
  };
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug: rawSlug } = await params;
  const decoded = decodeURIComponent(rawSlug || "").trim();
  const normalized = decoded.toLowerCase().replace(/[\s_]+/g, "-");
  const course =
    (await getCourseBySlugAsync(normalized)) ||
    (await getCourseBySlugAsync(decoded)) ||
    (await getCourseBySlugAsync(rawSlug));
  if (!course) notFound();

  const canonicalPath = getCourseDetailPath(course);
  if (
    canonicalPath === "/courses/python-programming" ||
    canonicalPath === "/courses/full-stack-web-development"
  ) {
    redirect(canonicalPath);
  }

  const instructor = getInstructorBySlug(course.instructorSlug);
  const [reviews, relatedCourses] = await Promise.all([
    fetchCourseReviewsApi(course.id),
    getRelatedCoursesAsync(course, 3),
  ]);

  return (
    <CourseDetailClient
      course={course}
      instructor={instructor}
      reviews={reviews}
      relatedCourses={relatedCourses}
    />
  );
}
