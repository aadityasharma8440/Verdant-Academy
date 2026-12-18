import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Instructor Login | CoreCraft",
  description:
    "Sign in to the CoreCraft Instructor Portal to manage your courses, classes, and students.",
};

export default function InstructorLoginPage() {
  return (
    <div className="min-h-screen bg-[#F9FAF9]">
      <header className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo />
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-sm font-medium text-[#374151] transition-colors hover:bg-[#F3F4F6] hover:text-[#1F2937]"
            >
              <ArrowLeft className="h-4 w-4 text-[#6B8F71]" />
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1040px] items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="w-full">
          <Suspense fallback={null}>
            <LoginForm initialMode="instructor-login" />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
