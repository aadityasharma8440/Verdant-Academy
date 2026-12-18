import { cn } from "@/lib/utils";

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[8px] bg-[#E5E7EB]/80 dark:bg-[#222730]",
        className
      )}
    />
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-white dark:border-[#282E38] dark:bg-[#1A1E24]">
      <SkeletonBlock className="aspect-[16/9] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-5 w-24 rounded-full" />
          <SkeletonBlock className="h-4 w-14" />
        </div>
        <SkeletonBlock className="h-5 w-4/5" />
        <SkeletonBlock className="h-4 w-1/2" />
        <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-3 dark:border-[#282E38]">
          <SkeletonBlock className="h-6 w-16" />
          <SkeletonBlock className="h-9 w-24 rounded-[8px]" />
        </div>
      </div>
    </div>
  );
}

export function DirectoryCardSkeleton() {
  return (
    <div className="space-y-4 rounded-[16px] border border-[#E5E7EB] bg-white p-6 dark:border-[#282E38] dark:bg-[#1A1E24]">
      <div className="flex items-center justify-between">
        <SkeletonBlock className="h-12 w-12 rounded-[12px]" />
        <SkeletonBlock className="h-5 w-20 rounded-full" />
      </div>
      <SkeletonBlock className="h-5 w-2/3" />
      <SkeletonBlock className="h-4 w-full" />
      <SkeletonBlock className="h-4 w-3/4" />
      <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-4 dark:border-[#282E38]">
        <SkeletonBlock className="h-4 w-20" />
        <SkeletonBlock className="h-8 w-24 rounded-[8px]" />
      </div>
    </div>
  );
}

