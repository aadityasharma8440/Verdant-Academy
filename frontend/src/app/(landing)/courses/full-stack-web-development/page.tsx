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

async function loadFullStackCourse(): Promise<Course | undefined> {
  const courses = await fetchCoursesApi({ limit: 50 });
  const match = courses.find((c) => {
    const slug = c.slug.toLowerCase();
    const title = c.title.toLowerCase();
    return (
      slug.includes("full-stack") ||
      slug.includes("fullstack") ||
      slug.includes("mern") ||
      title.includes("full-stack") ||
      title.includes("fullstack") ||
      title.includes("mern") ||
      slug.includes("web-development")
    );
  });
  if (!match) return undefined;
  return (await fetchCourseBySlugApi(match.slug)) || match;
}

export async function generateMetadata(): Promise<Metadata> {
  const course = await loadFullStackCourse();
  if (!course) {
    return {
      title: "Full-Stack Web Development",
      description: "Explore Full-Stack Web Development courses on CoreCraft.",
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

export default async function FullStackWebDevelopmentPage() {
  const course = await loadFullStackCourse();
  if (!course) {
    return (
      <CourseLandingEmpty
        title="Full-Stack Course Unavailable"
        description="We could not find a published Full-Stack Web Development course from the backend right now. Please browse all available courses."
      />
    );
  }

  const reviews = await fetchCourseReviewsApi(course.id);

  return (
    <CourseLandingClient
      variant="fullstack"
      course={course}
      reviews={reviews}
    />
  );
}
