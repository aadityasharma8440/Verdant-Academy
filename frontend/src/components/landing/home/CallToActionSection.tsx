import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CallToActionSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[22px] border border-[#3B5941] bg-gradient-to-br from-[#2F4835] via-[#3B5941] to-[#6B8F71] px-6 py-12 text-center text-white shadow-[0_28px_60px_-15px_rgba(47,72,53,0.38)] sm:px-12 sm:py-16">
          {/* Subtle 3D Layered Geometric Depth Accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-[32px] border border-white/15 bg-white/5 backdrop-blur-xs"
            style={{ transform: "rotate(18deg)" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-10 h-48 w-48 rounded-[28px] border border-white/10 bg-white/5"
            style={{ transform: "rotate(-14deg)" }}
          />

          <div className="relative z-10 mx-auto max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#FAF8F3] backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5" />
              Begin Your Learning Journey
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Start Learning Something New Today.
            </h2>
            <p className="text-sm leading-relaxed text-[#E5EDE6] sm:text-base">
              Join a community of learners and start building your future with
              structured, mentor-backed courses.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 pt-4 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="group bg-[#FAF8F3] text-[#2F4835] shadow-md hover:bg-white"
              >
                <Link href="/courses">
                  Explore Courses
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/30 bg-white/10 text-white backdrop-blur-xs hover:bg-white/20 hover:text-white"
              >
                <Link href="/register">Create Free Account</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
