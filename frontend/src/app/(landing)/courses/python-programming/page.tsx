import type { Metadata } from "next";
import { CourseLandingClient } from "@/components/landing/course-landing/CourseLandingClient";
import { CourseLandingEmpty } from "@/components/landing/course-landing/CourseLandingState";
import {
  fetchCourseBySlugApi,
  fetchCourseReviewsApi,
  fetchCoursesApi,
} from "@/lib/services/course.service";
import type { Course } from "@/types";

export const dynamic = "force-dynamic";

async function loadPythonCourse(): Promise<Course | undefined> {
  const courses = await fetchCoursesApi({ limit: 50 });
  const match = courses.find((c) => {
    const slug = c.slug.toLowerCase();
    const title = c.title.toLowerCase();
    return slug.includes("python") || title.includes("python");
  });
  if (!match) return undefined;
  return (await fetchCourseBySlugApi(match.slug)) || match;
}

export async function generateMetadata(): Promise<Metadata> {
  const course = await loadPythonCourse();
  if (!course) {
    return {
      title: "Python Programming",
      description: "Explore Python programming courses on CoreCraft.",
    };
  }
  return {
    title: course.title,
    description: course.subtitle || course.description,
    openGraph: {
      title: `${course.title} | CoreCraft`,
      description: course.subtitle || course.description,
      type: "article",
    },
  };
}

export default async function PythonProgrammingPage() {
  const course = await loadPythonCourse();
  if (!course) {
    return (
      <CourseLandingEmpty
        title="Python Course Unavailable"
        description="We could not find a published Python Programming course from the backend right now. Please browse all available courses."
      />
    );
  }

  const reviews = await fetchCourseReviewsApi(course.id);

  return (
    <CourseLandingClient
      variant="python"
      course={course}
      reviews={reviews}
    />
  );
}
