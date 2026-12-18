import type { Instructor } from "@/types";

export const INSTRUCTORS: Instructor[] = [];

export function getInstructorBySlug(slug: string): Instructor | undefined {
  return INSTRUCTORS.find((inst) => inst.slug === slug);
}
