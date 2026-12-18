"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Code2,
  Sparkles,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  heroContainerVariants,
  heroItemVariants,
  EASING_OUT,
} from "@/lib/animations";

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion();

  const floatTransition = (duration: number, delay = 0) =>
    shouldReduceMotion
      ? undefined
      : {
          duration,
          delay,
          repeat: Infinity,
          repeatType: "mirror" as const,
          ease: "easeInOut" as const,
        };

  return (
    <section className="relative overflow-hidden border-b border-[#E5E7EB] bg-gradient-to-b from-[#FAF8F3] via-[#F9FAF9] to-white py-12 sm:py-16 lg:py-22">
      {/* Subtle Architectural Grid & Ambient Depth Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#D5E1D7_1px,transparent_1px)] [background-size:24px_24px] opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-[420px] w-[420px] rounded-full bg-[#6B8F71]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-[340px] w-[340px] rounded-full bg-[#D5E1D7]/40 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Headline & Clear CTAs */}
          <motion.div
            variants={shouldReduceMotion ? undefined : heroContainerVariants}
            initial={shouldReduceMotion ? undefined : "hidden"}
            animate={shouldReduceMotion ? undefined : "visible"}
            className="space-y-6 text-center lg:col-span-6 lg:text-left"
          >
            <motion.div
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="flex justify-center lg:justify-start"
            >
              <Badge
                variant="outline"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E1D7] bg-[#EEF3EE]/90 px-3.5 py-1 text-xs font-semibold text-[#2F4835] shadow-2xs backdrop-blur-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#6B8F71]" />
                <span>Learn New Skills. Build Your Future.</span>
              </Badge>
            </motion.div>

            <motion.h1
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="text-3xl font-extrabold tracking-tight text-[#1F2937] sm:text-5xl lg:text-[54px] lg:leading-[1.1]"
            >
              Learn{" "}
              <span className="text-[#6B8F71]">Practical Skills</span> That
              Move Your{" "}
              <span className="text-[#2F4835]">Career Forward</span>.
            </motion.h1>

            <motion.p
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="mx-auto max-w-xl text-base leading-relaxed text-[#4B5563] sm:text-lg lg:mx-0"
            >
              Explore expert-led masterclasses, develop in-demand digital
              expertise, and advance your professional journey with practical,
              project-driven learning.
            </motion.p>

            <motion.div
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row sm:gap-4 lg:justify-start"
            >
              <Button
                asChild
                size="lg"
                className="group h-12 w-full rounded-[10px] bg-[#6B8F71] px-7 text-sm font-semibold text-white shadow-[0_10px_25px_-6px_rgba(47,72,53,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#58785E] hover:shadow-[0_14px_30px_-6px_rgba(47,72,53,0.4)] sm:w-auto"
              >
                <Link href="/courses">
                  Explore Courses
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 w-full rounded-[10px] border-[#D5E1D7] bg-white/90 px-6 text-sm font-medium text-[#374151] shadow-xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#6B8F71]/60 hover:bg-[#FAF8F3] sm:w-auto"
              >
                <Link href="/become-instructor">Become an Instructor</Link>
              </Button>
            </motion.div>

            <motion.div
              variants={shouldReduceMotion ? undefined : heroItemVariants}
              className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-[#4B5563] sm:text-sm lg:justify-start"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-[#D5E1D7] bg-[#EEF3EE] text-[#2F4835]">
                  <Star className="h-3.5 w-3.5 fill-[#6B8F71] text-[#6B8F71]" />
                </span>
                <span>
                  <strong className="font-semibold text-[#1F2937]">4.9/5</strong>{" "}
                  rating from 10k+ learners
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-[#D5E1D7] bg-[#EEF3EE] text-[#2F4835]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#6B8F71]" />
                </span>
                <span>
                  <strong className="font-semibold text-[#1F2937]">100%</strong>{" "}
                  self-paced &amp; mentor-backed
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: 3D Framed Real Educational Image */}
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={
              shouldReduceMotion
                ? undefined
                : { duration: 0.55, delay: 0.15, ease: EASING_OUT }
            }
            className="relative mx-auto w-full max-w-lg lg:col-span-6 lg:max-w-none"
          >
            <div
              className="relative mx-auto flex items-center justify-center py-6 sm:px-4"
              style={{ perspective: "1200px" }}
            >
              {/* Back 3D Depth Plate */}
              <div
                aria-hidden="true"
                className="absolute inset-x-6 inset-y-8 rounded-[26px] border border-[#D5E1D7]/80 bg-gradient-to-br from-[#EEF3EE] via-[#FAF8F3] to-[#E5EDE6] shadow-[0_24px_60px_-15px_rgba(47,72,53,0.16)]"
                style={{
                  transform: "rotateY(-6deg) rotateX(3deg) translateZ(-24px)",
                }}
              />

              {/* Real Hero Photo in 3D Card Frame */}
              <motion.div
                animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
                transition={floatTransition(6, 0)}
                className="relative z-10 aspect-[4/3] w-full max-w-[500px] overflow-hidden rounded-[20px] border border-[#D5E1D7] bg-white shadow-[0_25px_55px_-12px_rgba(31,41,55,0.2),0_10px_25px_-6px_rgba(107,143,113,0.18)]"
                style={{
                  transform: "rotateY(-4deg) rotateX(2deg)",
                  transformStyle: "preserve-3d",
                }}
              >
                <Image
                  src="/images/hero-education-bg.jpg"
                  alt="Verdant Academy online learning study desk and modern education workspace"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 500px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2F4835]/20 via-transparent to-transparent"
                />
              </motion.div>

              {/* Floating 3D Badge: Verified Certificate (Top Right, non-overlapping) */}
              <motion.div
                animate={shouldReduceMotion ? undefined : { y: [0, -8, 0] }}
                transition={floatTransition(5, 0.4)}
                className="absolute -right-1 top-1 z-20 hidden items-center gap-2.5 rounded-[14px] border border-[#D5E1D7] bg-white/95 px-3.5 py-2.5 shadow-[0_18px_35px_-10px_rgba(47,72,53,0.22)] backdrop-blur-md sm:flex"
                style={{
                  transform: "rotateY(-6deg) rotateX(4deg) translateZ(28px)",
                }}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#EEF3EE] text-[#2F4835]">
                  <Award className="h-5 w-5 text-[#6B8F71]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1F2937]">
                    Verified Certificate
                  </p>
                  <p className="text-[11px] text-[#6B7280]">
                    Public Credential ID
                  </p>
                </div>
              </motion.div>

              {/* Floating 3D Card: Skill Stack (Bottom Left, non-overlapping) */}
              <motion.div
                animate={shouldReduceMotion ? undefined : { y: [0, 8, 0] }}
                transition={floatTransition(5.5, 0.8)}
                className="absolute -left-1 bottom-1 z-20 hidden items-center gap-3 rounded-[14px] border border-[#D5E1D7] bg-[#FAF8F3]/95 px-4 py-3 shadow-[0_18px_35px_-10px_rgba(31,41,55,0.18)] backdrop-blur-md sm:flex"
                style={{
                  transform: "rotateY(5deg) rotateX(3deg) translateZ(24px)",
                }}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#2F4835] text-white">
                  <Code2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1F2937]">
                    Project-Driven Tracks
                  </p>
                  <p className="text-[11px] text-[#6B7280]">
                    Next.js · AI · Design Systems
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
