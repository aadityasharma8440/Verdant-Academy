"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FolderGit2,
  LayoutDashboard,
  Layers,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { EASING_OUT } from "@/lib/animations";

function IsometricCube({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Top face */}
      <polygon
        points="24,4 42,14 24,24 6,14"
        className="fill-[#C3D39A]/25 stroke-[#87965A]/70 dark:fill-[#C3D39A]/18 dark:stroke-[#C3D39A]/65"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Left face */}
      <polygon
        points="6,14 24,24 24,44 6,34"
        className="fill-[#6B8F71]/20 stroke-[#6B8F71]/60 dark:fill-[#6B8F71]/16 dark:stroke-[#A0AD68]/55"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Right face */}
      <polygon
        points="42,14 24,24 24,44 42,34"
        className="fill-[#2F4835]/15 stroke-[#6B8F71]/55 dark:fill-[#1A281F]/55 dark:stroke-[#7FA886]/50"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const SIDEBAR_ITEMS = [
  { icon: LayoutDashboard, label: "Overview", active: true },
  { icon: BookOpen, label: "Modules", active: false },
  { icon: Layers, label: "Tracks", active: false },
  { icon: FolderGit2, label: "Projects", active: false },
  { icon: Award, label: "Certificates", active: false },
  { icon: Settings, label: "Settings", active: false },
];

const TRACK_MILESTONES = [
  {
    title: "Code Modules",
    subtitle: "Guided hands-on lessons",
    dotClass: "bg-[#6B8F71] dark:bg-[#A0AD68]",
  },
  {
    title: "Architecture",
    subtitle: "Structured system patterns",
    dotClass: "bg-[#87965A] dark:bg-[#C3D39A]",
  },
  {
    title: "Milestones",
    subtitle: "Quizzes & completion tracks",
    dotClass: "bg-[#C2A45F] dark:bg-[#D4BA7A]",
  },
];

export function HeroDashboardVisual() {
  const shouldReduceMotion = useReducedMotion();

  const floatAnim = (offsetY: number, duration: number, delay = 0) =>
    shouldReduceMotion
      ? undefined
      : {
          y: [0, offsetY, 0],
          transition: {
            duration,
            delay,
            repeat: Infinity,
            repeatType: "mirror" as const,
            ease: "easeInOut" as const,
          },
        };

  return (
    <motion.div
      initial={shouldReduceMotion ? undefined : { opacity: 0, y: 26, scale: 0.98 }}
      animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      transition={
        shouldReduceMotion
          ? undefined
          : { duration: 0.65, delay: 0.14, ease: EASING_OUT }
      }
      className="relative mx-auto w-full max-w-[600px] select-none overflow-hidden py-4 sm:overflow-visible sm:px-4 sm:py-10 lg:max-w-none"
      style={{ perspective: "1400px" }}
    >
      {/* Ambient Radial Glow Behind Composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-[#6B8F71]/24 via-[#A3AD75]/18 to-transparent blur-[72px] dark:from-[#6B8F71]/32 dark:via-[#7FA886]/20"
      />

      {/* Subtle Connecting Lines SVG (matches reference geometric constellation) */}
      <svg
        viewBox="0 0 600 460"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55 dark:opacity-45"
      >
        <line
          x1="150"
          y1="38"
          x2="45"
          y2="195"
          className="stroke-[#6B8F71]/40 dark:stroke-[#A0AD68]/40"
          strokeWidth="1"
        />
        <line
          x1="150"
          y1="38"
          x2="340"
          y2="92"
          className="stroke-[#6B8F71]/35 dark:stroke-[#A0AD68]/35"
          strokeWidth="1"
        />
        <line
          x1="45"
          y1="195"
          x2="165"
          y2="405"
          className="stroke-[#6B8F71]/35 dark:stroke-[#A0AD68]/35"
          strokeWidth="1"
        />
        <line
          x1="165"
          y1="405"
          x2="390"
          y2="375"
          className="stroke-[#6B8F71]/30 dark:stroke-[#7FA886]/30"
          strokeWidth="1"
        />
      </svg>

      {/* Floating 3D Translucent Isometric Cubes */}
      <motion.div
        animate={floatAnim(-7, 6.5, 0)}
        className="pointer-events-none absolute left-[20%] top-1 z-10 hidden sm:block"
      >
        <IsometricCube className="h-9 w-9 drop-shadow-[0_6px_12px_rgba(47,72,53,0.18)]" />
      </motion.div>
      <motion.div
        animate={floatAnim(8, 7.2, 0.5)}
        className="pointer-events-none absolute left-0 top-[42%] z-10 hidden sm:block"
      >
        <IsometricCube className="h-10 w-10 drop-shadow-[0_8px_16px_rgba(47,72,53,0.2)]" />
      </motion.div>
      <motion.div
        animate={floatAnim(-6, 6.8, 0.9)}
        className="pointer-events-none absolute bottom-3 left-[24%] z-10 hidden sm:block"
      >
        <IsometricCube className="h-8 w-8 drop-shadow-[0_6px_12px_rgba(47,72,53,0.18)]" />
      </motion.div>

      {/* Main 3D Floating Coding Dashboard Browser Window */}
      <motion.div
        animate={floatAnim(-5, 7, 0)}
        className="relative z-10 mx-auto w-full max-w-[490px] overflow-hidden rounded-[18px] border border-[#C8D6C9] bg-white/92 shadow-[0_20px_50px_-14px_rgba(31,41,55,0.18),0_8px_22px_-10px_rgba(107,143,113,0.16)] backdrop-blur-xl transition-transform duration-300 sm:rounded-[20px] sm:[transform:rotateY(-4deg)_rotateX(2deg)] sm:shadow-[0_28px_65px_-16px_rgba(31,41,55,0.2),0_10px_28px_-10px_rgba(107,143,113,0.18)] lg:mx-0 lg:mr-14 dark:border-[#7FA886]/35 dark:bg-[#131C16]/90 dark:shadow-[0_34px_75px_-16px_rgba(0,0,0,0.75)]"
        style={{
          transformStyle: "preserve-3d",
        }}
      >
        {/* Browser Top Chrome Bar */}
        <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F6F8F5] px-3.5 py-2.5 dark:border-white/10 dark:bg-[#18231C]">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D98A6C]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#C9A962]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#6B8F71]/85" />
            <div className="ml-2 hidden items-center gap-0.5 text-[#9CA3AF] sm:flex">
              <ChevronLeft className="h-3.5 w-3.5" />
              <ChevronRight className="h-3.5 w-3.5" />
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-[#D5E1D7] bg-white px-3 py-0.5 font-mono text-[10px] text-[#4B5563] dark:border-white/10 dark:bg-[#0E1511]/80 dark:text-[#9CA3AF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6B8F71] dark:bg-[#A0AD68]" />
            corecraft.app/classroom
          </div>

          <div className="hidden w-10 sm:block" />
        </div>

        {/* Mobile Compact Tab Strip (replaces cramped sidebar on small screens) */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#E5E7EB] bg-[#F8FAF7] px-3 py-2 sm:hidden dark:border-white/10 dark:bg-[#101813]">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] bg-[#2F4835] text-[8px] font-bold text-white dark:bg-[#6B8F71]">
            CC
          </span>
          {SIDEBAR_ITEMS.slice(0, 4).map((item) => (
            <span
              key={item.label}
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                item.active
                  ? "bg-[#EEF3EE] text-[#2F4835] dark:bg-[#1E2E24] dark:text-[#C3D39A]"
                  : "text-[#6B7280] dark:text-[#8E9B92]"
              }`}
            >
              {item.label}
            </span>
          ))}
        </div>

        {/* Dashboard Body: Sidebar + Main Content */}
        <div className="grid grid-cols-12 sm:min-h-[295px]">
          {/* Compact Sidebar (tablet & desktop) */}
          <div className="hidden border-r border-[#E5E7EB] bg-[#F8FAF7] p-3 sm:col-span-3 sm:block dark:border-white/10 dark:bg-[#101813]">
            <div className="mb-3 flex items-center gap-2 rounded-[8px] border border-[#D5E1D7]/70 bg-white px-2 py-1.5 dark:border-white/10 dark:bg-[#18231C]">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] bg-[#2F4835] text-[9px] font-bold text-white dark:bg-[#6B8F71]">
                CC
              </span>
              <span className="truncate text-[10px] font-semibold text-[#1F2937] dark:text-[#E5ECE6]">
                CoreCraft
              </span>
            </div>

            <div className="space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2 rounded-[7px] px-2 py-1.5 text-[10px] font-medium transition-colors ${
                      item.active
                        ? "bg-[#EEF3EE] text-[#2F4835] dark:bg-[#1E2E24] dark:text-[#C3D39A]"
                        : "text-[#6B7280] dark:text-[#8E9B92]"
                    }`}
                  >
                    <Icon className="h-3 w-3 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Main Dashboard Workspace */}
          <div className="col-span-12 flex flex-col gap-3 bg-white p-3.5 sm:col-span-9 sm:p-4 dark:bg-[#131C16]">
            {/* Header + Learning Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#1F2937] dark:text-white">
                  Learning Progress
                </p>
                <span className="rounded-full border border-[#D5E1D7] bg-[#EEF3EE] px-2 py-0.5 font-mono text-[9px] font-semibold text-[#2F4835] dark:border-[#7FA886]/30 dark:bg-[#1A281F] dark:text-[#C3D39A]">
                  Active Track
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-white/10">
                <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#2F4835] via-[#6B8F71] to-[#A0AD68]" />
              </div>
            </div>

            {/* Code Editor Preview */}
            <div className="overflow-hidden rounded-[12px] border border-[#D5E1D7] bg-[#16201A] shadow-inner dark:border-white/10 dark:bg-[#0B110D]">
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#D98A6C]/70" />
                  <span className="h-2 w-2 rounded-full bg-[#C9A962]/70" />
                  <span className="h-2 w-2 rounded-full bg-[#6B8F71]/80" />
                </div>
                <span className="font-mono text-[9px] text-[#9CA3AF]">
                  learning-track.ts
                </span>
              </div>
              <pre className="overflow-x-auto px-3 py-2.5 font-mono text-[10px] leading-[1.6] text-[#D1DCD3]">
                <code>
                  <span className="text-[#A0AD68]">export async function</span>{" "}
                  <span className="text-[#C3D39A]">buildSkills</span>() {"{\n"}
                  {"  "}
                  <span className="text-[#A0AD68]">const</span> modules ={" "}
                  <span className="text-[#D4BA7A]">&quot;hands-on&quot;</span>;
                  {"\n"}
                  {"  "}
                  <span className="text-[#A0AD68]">await</span> practice(modules);
                  {"\n"}
                  {"  "}
                  <span className="text-[#A0AD68]">return</span>{" "}
                  <span className="text-[#C3D39A]">passExam</span>(70);
                  {"\n"}
                  {"}"}
                </code>
              </pre>
            </div>

            {/* Project Workflow Visualization (Clean SVG Flowchart) */}
            <div className="rounded-[12px] border border-[#E5E7EB] bg-[#F8FAF7] px-3 py-2.5 dark:border-white/10 dark:bg-[#0F1712]">
              <p className="mb-2 text-[9px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#8E9B92]">
                Project Workflow
              </p>
              <svg
                viewBox="0 0 320 44"
                fill="none"
                aria-hidden="true"
                className="h-auto w-full"
              >
                <rect
                  x="2"
                  y="10"
                  width="66"
                  height="24"
                  rx="6"
                  className="fill-[#EEF3EE] stroke-[#6B8F71]/70 dark:fill-[#1A281F] dark:stroke-[#7FA886]/60"
                  strokeWidth="1"
                />
                <text
                  x="35"
                  y="25"
                  textAnchor="middle"
                  className="fill-[#2F4835] text-[8px] font-semibold dark:fill-[#C3D39A]"
                >
                  Lessons
                </text>

                <line
                  x1="68"
                  y1="22"
                  x2="86"
                  y2="22"
                  className="stroke-[#6B8F71]/70 dark:stroke-[#A0AD68]/70"
                  strokeWidth="1.2"
                />

                <rect
                  x="86"
                  y="10"
                  width="66"
                  height="24"
                  rx="6"
                  className="fill-[#EEF3EE] stroke-[#6B8F71]/70 dark:fill-[#1A281F] dark:stroke-[#7FA886]/60"
                  strokeWidth="1"
                />
                <text
                  x="119"
                  y="25"
                  textAnchor="middle"
                  className="fill-[#2F4835] text-[8px] font-semibold dark:fill-[#C3D39A]"
                >
                  Practice
                </text>

                <line
                  x1="152"
                  y1="22"
                  x2="170"
                  y2="22"
                  className="stroke-[#6B8F71]/70 dark:stroke-[#A0AD68]/70"
                  strokeWidth="1.2"
                />

                <rect
                  x="170"
                  y="10"
                  width="60"
                  height="24"
                  rx="6"
                  className="fill-[#EEF3EE] stroke-[#87965A]/80 dark:fill-[#1F2E23] dark:stroke-[#A0AD68]/70"
                  strokeWidth="1"
                />
                <text
                  x="200"
                  y="25"
                  textAnchor="middle"
                  className="fill-[#2F4835] text-[8px] font-semibold dark:fill-[#C3D39A]"
                >
                  Quiz
                </text>

                <line
                  x1="230"
                  y1="22"
                  x2="248"
                  y2="22"
                  className="stroke-[#C2A45F]/80 dark:stroke-[#D4BA7A]/70"
                  strokeWidth="1.2"
                />

                <rect
                  x="248"
                  y="10"
                  width="70"
                  height="24"
                  rx="6"
                  className="fill-[#FAF5E8] stroke-[#C2A45F]/80 dark:fill-[#2A2416] dark:stroke-[#D4BA7A]/65"
                  strokeWidth="1"
                />
                <text
                  x="283"
                  y="25"
                  textAnchor="middle"
                  className="fill-[#7C6226] text-[8px] font-semibold dark:fill-[#E5CF95]"
                >
                  Certificate
                </text>
              </svg>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating Cards Container: side-by-side grid on mobile, floating absolute on tablet/desktop */}
      <div className="mt-3 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:mt-0 sm:contents">
        {/* Floating Glass Card A: Verified Certificate (Top Right) */}
        <motion.div
          animate={floatAnim(-7, 5.4, 0.3)}
          className="relative z-20 flex flex-col justify-between rounded-[16px] border border-[#D5E1D7] bg-white/88 p-3.5 shadow-[0_14px_32px_-12px_rgba(47,72,53,0.18)] backdrop-blur-xl sm:absolute sm:right-0 sm:top-4 sm:w-[250px] sm:rounded-[18px] sm:p-4 sm:shadow-[0_22px_48px_-14px_rgba(47,72,53,0.22)] dark:border-[#7FA886]/40 dark:bg-[#17211B]/86 dark:shadow-[0_26px_54px_-14px_rgba(0,0,0,0.72)]"
        >
          <div className="flex items-start gap-2.5 sm:gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#C2A45F]/45 bg-[#FAF5E8] text-[#9A7A31] sm:h-10 sm:w-10 sm:rounded-[11px] dark:border-[#D4BA7A]/40 dark:bg-[#2A2416] dark:text-[#E5CF95]">
              <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold leading-snug text-[#1F2937] sm:text-sm dark:text-white">
                Verified Certificate
              </p>
              <p className="text-[10px] text-[#6B7280] sm:text-[11px] dark:text-[#9CA3AF]">
                Security Badge
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-end justify-between gap-2 border-t border-[#E5E7EB] pt-2.5 sm:mt-3.5 sm:pt-3 dark:border-white/10">
            <div className="space-y-0.5 text-[10px] sm:space-y-1 sm:text-[11px]">
              <p className="font-medium text-[#4B5563] dark:text-[#B9C5BC]">
                Issued For:
              </p>
              <p className="font-semibold text-[#1F2937] dark:text-[#E5ECE6]">
                Official Credential
              </p>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C2A45F]/45 bg-gradient-to-br from-[#FAF5E8] to-[#EFE4C3] text-[#9A7A31] shadow-xs sm:h-10 sm:w-10 dark:border-[#D4BA7A]/40 dark:from-[#2F2818] dark:to-[#1E1A11] dark:text-[#E5CF95]">
              <Award className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
          </div>
        </motion.div>

        {/* Floating Glass Card B: Project-Driven Tracks (Bottom Right) */}
        <motion.div
          animate={floatAnim(7, 6, 0.65)}
          className="relative z-20 rounded-[16px] border border-[#D5E1D7] bg-white/88 p-3.5 shadow-[0_14px_32px_-12px_rgba(47,72,53,0.18)] backdrop-blur-xl sm:absolute sm:bottom-2 sm:right-2 sm:w-[240px] sm:rounded-[18px] sm:p-4 sm:shadow-[0_22px_48px_-14px_rgba(47,72,53,0.22)] dark:border-[#7FA886]/40 dark:bg-[#17211B]/86 dark:shadow-[0_26px_54px_-14px_rgba(0,0,0,0.72)]"
        >
          <p className="text-xs font-bold text-[#1F2937] sm:text-sm dark:text-white">
            Project-Driven Tracks
          </p>
          <p className="text-[10px] text-[#6B7280] sm:text-[11px] dark:text-[#9CA3AF]">
            Interactive Progress
          </p>

          <div className="relative mt-2.5 space-y-2.5 pl-4 sm:mt-3.5 sm:space-y-3 sm:pl-5">
            <span
              aria-hidden="true"
              className="absolute bottom-2 left-[4px] top-2 w-px bg-[#D5E1D7] sm:left-[5px] dark:bg-white/15"
            />
            {TRACK_MILESTONES.map((item) => (
              <div key={item.title} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute -left-4 top-1 h-2 w-2 rounded-full ring-3 ring-white sm:-left-5 sm:h-2.5 sm:w-2.5 sm:ring-4 dark:ring-[#17211B] ${item.dotClass}`}
                />
                <p className="text-[11px] font-semibold leading-tight text-[#1F2937] sm:text-xs dark:text-[#F3F4F6]">
                  {item.title}
                </p>
                <p className="text-[9px] text-[#6B7280] sm:text-[10px] dark:text-[#9CA3AF]">
                  {item.subtitle}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
