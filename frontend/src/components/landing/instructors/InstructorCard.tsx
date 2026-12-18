import Link from "next/link";
import Image from "next/image";
import { BookOpen, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/common/RatingStars";
import { formatCompactNumber, cn } from "@/lib/utils";
import type { Instructor } from "@/types";

interface InstructorCardProps {
  instructor: Instructor;
  className?: string;
}

export function InstructorCard({ instructor, className }: InstructorCardProps) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col rounded-[16px] border border-[#E5E7EB] bg-gradient-to-b from-white to-[#FAF8F3]/50 p-6 shadow-[0_8px_24px_-10px_rgba(31,41,55,0.08)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#D5E1D7] hover:shadow-[0_22px_42px_-14px_rgba(47,72,53,0.16)]",
        className
      )}
    >
      <div className="flex items-start gap-4">
        <div className="relative shrink-0">
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-1 translate-y-1 rounded-full bg-[#D5E1D7]/70 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:translate-y-1.5"
          />
          <Image
            src={instructor.image}
            alt={instructor.name}
            width={64}
            height={64}
            className="relative h-16 w-16 rounded-full border-2 border-white bg-[#EEF3EE] object-cover shadow-xs"
          />
        </div>
        <div className="min-w-0 flex-1">
          <Badge className="mb-1.5">{instructor.specialty}</Badge>
          <h3 className="truncate text-base font-semibold text-[#1F2937]">
            <Link
              href={`/instructors/${instructor.slug}`}
              className="hover:text-[#6B8F71]"
            >
              {instructor.name}
            </Link>
          </h3>
          <p className="line-clamp-1 text-xs font-medium text-[#6B7280]">
            {instructor.title}
          </p>
        </div>
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#6B7280]">
        {instructor.shortBio}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-4 text-xs text-[#6B7280]">
        <RatingStars rating={instructor.rating} size="sm" />
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5 text-[#6B8F71]" />
            {instructor.coursesCount} courses
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-[#6B8F71]" />
            {formatCompactNumber(instructor.studentsCount)}
          </span>
        </div>
      </div>

      <div className="mt-4 pt-1">
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link href={`/instructors/${instructor.slug}`}>View Profile</Link>
        </Button>
      </div>
    </article>
  );
}

