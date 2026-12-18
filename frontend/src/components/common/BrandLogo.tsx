import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  showText?: boolean;
}

export function BrandLogo({ className, showText = true }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B8F71]",
        className
      )}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[#D5E1D7] bg-[#EEF3EE] shadow-xs">
        <img
          src="/images/corecraft-logo.jpg"
          alt="CoreCraft"
          className="h-full w-full object-cover"
        />
      </span>
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="text-base font-semibold tracking-tight text-[#1F2937]">
            CoreCraft
          </span>
          <span className="text-[10px] font-medium tracking-wider text-[#6B8F71] uppercase">
            Learning
          </span>
        </span>
      )}
    </Link>
  );
}

