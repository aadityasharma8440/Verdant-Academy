import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Camera,
  Code2,
  Cpu,
  Megaphone,
  Palette,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import { Tilt3DCard } from "@/components/common/animations/Tilt3DCard";
import type { Category } from "@/types";
import { cn } from "@/lib/utils";

const ICON_MAP = {
  Code2,
  Terminal,
  Palette,
  BarChart3,
  Megaphone,
  Briefcase,
  Camera,
  Sparkles,
  Cpu,
  ShieldCheck,
} as const;

interface CategoryCardProps {
  category: Category;
  courseCount?: number;
  className?: string;
}

export function CategoryCard({
  category,
  courseCount,
  className,
}: CategoryCardProps) {
  const Icon = ICON_MAP[category.iconName];

  return (
    <Tilt3DCard maxTilt={4}>
      <Link
        href={`/categories/${category.slug}`}
        className={cn(
          "group relative flex h-full flex-col justify-between overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-gradient-to-b from-white to-[#FAF8F3]/60 p-5 shadow-[0_6px_20px_-8px_rgba(31,41,55,0.08)] transition-all duration-300 ease-out hover:border-[#D5E1D7] hover:shadow-[0_20px_40px_-14px_rgba(47,72,53,0.16)]",
          className
        )}
      >
        {/* Subtle 3D Top Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D5E1D7] to-transparent opacity-80"
        />

        <div>
          {/* 3D Layered Icon Plinth */}
          <div className="relative inline-flex">
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-1 translate-y-1 rounded-[12px] bg-[#D5E1D7]/70 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:translate-y-1.5 group-hover:rotate-3"
            />
            <div className="relative flex h-12 w-12 items-center justify-center rounded-[12px] border border-[#D5E1D7] bg-gradient-to-br from-[#EEF3EE] to-white text-[#2F4835] shadow-xs transition-all duration-300 group-hover:-translate-y-0.5 group-hover:from-[#6B8F71] group-hover:to-[#2F4835] group-hover:text-white">
              <Icon className="h-5 w-5" />
            </div>
          </div>

          <h3 className="mt-5 text-base font-semibold text-[#1F2937] transition-colors group-hover:text-[#2F4835]">
            {category.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#6B7280]">
            {category.description}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB]/80 pt-3.5 text-xs font-medium">
          <span className="text-[#6B7280]">
            {courseCount ?? category.courseCountDisplay} Courses
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#6B8F71] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#2F4835]">
            Explore
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </Link>
    </Tilt3DCard>
  );
}
