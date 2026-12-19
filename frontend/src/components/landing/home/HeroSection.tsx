"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HeroDashboardVisual } from "@/components/landing/home/HeroDashboardVisual";
import {
  heroContainerVariants,
  heroItemVariants,
} from "@/lib/animations";

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-[#E5E7EB]/80 bg-gradient-to-b from-[#FAF8F3] via-[#F4F7F3] to-white py-14 transition-colors duration-200 sm:py-20 lg:py-24 dark:border-white/10 dark:from-[#0C130F] dark:via-[#111914] dark:to-[#121519]">
      {/* Top Luminous Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#6B8F71]/45 to-transparent dark:via-[#A0AD68]/45"
      />

      {/* Dotted-Grid Pattern (adapts cleanly to Light & Dark modes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#C8D6C9_1px,transparent_1px)] [background-size:26px_26px] opacity-55 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_45%,#000_55%,transparent_100%)] dark:bg-[radial-gradient(rgba(160,173,104,0.22)_1px,transparent_1px)] dark:opacity-65"
      />

      {/* Ambient Sage & Deep-Forest Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[8%] h-[440px] w-[440px] rounded-full bg-[#6B8F71]/16 blur-[115px] dark:bg-[#7FA886]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-[2%] h-[360px] w-[360px] rounded-full bg-[#D5E1D7]/50 blur-[105px] dark:bg-[#2F4835]/35"
      />

      {/* Subtle Edge Vignette in Dark Mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(9,14,11,0.55)_100%)] dark:block"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Headline & CTAs */}
          <motion.div
            variants={shouldReduceMotion ? undefined : heroContainerVariants}
            initial={shouldReduceMotion ? undefined : "hidden"}
            animate={shouldReduceMotion ? undefined : "visible"}
            className="space-y-7 text-center lg:col-span-5 lg:text-left"
          >
            <motion.div
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="flex justify-center lg:justify-start"
            >
              <Badge
                variant="outline"
                className="inline-flex items-center gap-2 rounded-full border border-[#D5E1D7] bg-[#EEF3EE]/90 px-4 py-1.5 text-xs font-semibold text-[#2F4835] shadow-2xs backdrop-blur-sm dark:border-[#7FA886]/35 dark:bg-[#1A281F]/80 dark:text-[#C3D39A]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#6B8F71] dark:bg-[#A0AD68]" />
                <Sparkles className="h-3.5 w-3.5 text-[#6B8F71] dark:text-[#A0AD68]" />
                <span>CoreCraft Learning Platform</span>
              </Badge>
            </motion.div>

            <motion.h1
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="text-4xl font-extrabold tracking-[-0.03em] text-[#1F2937] sm:text-5xl lg:text-[54px] lg:leading-[1.08] dark:text-[#F3F4F6]"
            >
              Learn{" "}
              <span className="bg-gradient-to-r from-[#3B5941] via-[#6B8F71] to-[#87965A] bg-clip-text text-transparent dark:from-[#C3D39A] dark:via-[#A0AD68] dark:to-[#7FA886]">
                Practical Skills
              </span>{" "}
              That Move Your{" "}
              <span className="text-[#2F4835] dark:text-[#E5ECE6]">
                Career Forward
              </span>
              .
            </motion.h1>

            <motion.p
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="mx-auto max-w-xl text-base leading-relaxed text-[#4B5563] sm:text-lg lg:mx-0 dark:text-[#9CA3AF]"
            >
              Explore structured courses, watch recorded lessons at your own
              pace, practice with AI-assisted tutoring, and earn verifiable
              completion certificates.
            </motion.p>

            {/* Polished CTA Buttons */}
            <motion.div
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="flex flex-col items-center justify-center gap-3.5 pt-1 sm:flex-row sm:gap-4 lg:justify-start"
            >
              <Button
                asChild
                size="lg"
                className="group h-12 w-full rounded-[12px] border border-[#58785E]/50 bg-[#6B8F71] px-7 text-sm font-semibold tracking-tight text-white shadow-[0_12px_28px_-10px_rgba(47,72,53,0.45)] transition-all duration-250 ease-out hover:-translate-y-0.5 hover:bg-[#58785E] hover:shadow-[0_16px_34px_-10px_rgba(47,72,53,0.55)] active:scale-[0.98] sm:w-auto dark:border-[#A0AD68]/35 dark:bg-[#6B8F71] dark:hover:bg-[#769C7C] dark:hover:shadow-[0_16px_34px_-10px_rgba(127,168,134,0.42)]"
              >
                <Link href="/courses">
                  Explore Courses
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-250 ease-out group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="group h-12 w-full rounded-[12px] border border-[#6B8F71]/40 bg-white/40 px-7 text-sm font-semibold tracking-tight text-[#2F4835] shadow-none backdrop-blur-md transition-all duration-250 ease-out hover:-translate-y-0.5 hover:border-[#6B8F71]/75 hover:bg-[#EEF3EE]/85 hover:text-[#2F4835] hover:shadow-[0_12px_28px_-10px_rgba(107,143,113,0.38)] active:scale-[0.98] sm:w-auto dark:border-[#7FA886]/45 dark:bg-[#141D17]/40 dark:text-[#E5ECE6] dark:hover:border-[#A0AD68]/70 dark:hover:bg-[#1F3025]/70 dark:hover:text-white dark:hover:shadow-[0_12px_28px_-10px_rgba(160,173,104,0.32)]"
              >
                <Link href="/become-instructor">
                  Teach on CoreCraft
                  <ArrowRight className="ml-2 h-4 w-4 text-[#6B8F71] transition-transform duration-250 ease-out group-hover:translate-x-1 dark:text-[#A0AD68]" />
                </Link>
              </Button>
            </motion.div>

            {/* Honest Feature Highlights */}
            <motion.div
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 pt-2 text-xs text-[#4B5563] sm:text-sm lg:justify-start dark:text-[#9CA3AF]"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#D5E1D7] bg-[#EEF3EE] text-[#2F4835] dark:border-[#7FA886]/30 dark:bg-[#1A281F] dark:text-[#C3D39A]">
                  <PlayCircle className="h-4 w-4 text-[#6B8F71] dark:text-[#A0AD68]" />
                </span>
                <span>
                  <strong className="font-semibold text-[#1F2937] dark:text-[#F3F4F6]">
                    Self-Paced
                  </strong>{" "}
                  recorded lessons &amp; quizzes
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#D5E1D7] bg-[#EEF3EE] text-[#2F4835] dark:border-[#7FA886]/30 dark:bg-[#1A281F] dark:text-[#C3D39A]">
                  <CheckCircle2 className="h-4 w-4 text-[#6B8F71] dark:text-[#A0AD68]" />
                </span>
                <span>
                  <strong className="font-semibold text-[#1F2937] dark:text-[#F3F4F6]">
                    Verified
                  </strong>{" "}
                  completion certificates
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: 3D Floating Coding Dashboard + Glass Cards */}
          <div className="lg:col-span-7">
            <HeroDashboardVisual />
          </div>
        </div>
      </div>
    </section>
  );
}
