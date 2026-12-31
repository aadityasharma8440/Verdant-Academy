import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CourseLandingEmptyProps {
  title: string;
  description: string;
}

export function CourseLandingEmpty({
  title,
  description,
}: CourseLandingEmptyProps) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#F9FAF9] px-4 py-16 dark:bg-[#121519]">
      <div className="w-full max-w-md rounded-[14px] border border-[#E5E7EB] bg-white p-8 text-center shadow-xs dark:border-[#282E38] dark:bg-[#1A1E24]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[10px] border border-[#D5E1D7] bg-[#EEF3EE] text-[#6B8F71] dark:border-[#2E4436] dark:bg-[#1A281F] dark:text-[#7FA886]">
          <BookOpen className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-[#1F2937] dark:text-[#F3F4F6]">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
          {description}
        </p>
        <Button asChild className="mt-6 bg-[#6B8F71] text-white hover:bg-[#58785E]">
          <Link href="/courses">
            <ArrowLeft className="h-4 w-4" />
            Browse All Courses
          </Link>
        </Button>
      </div>
    </div>
  );
}
