import { DirectoryCardSkeleton, SkeletonBlock } from "@/components/common/SkeletonCard";

export default function DirectoryLoading() {
  return (
    <div className="min-h-screen bg-[#F9FAF9]">
      <div className="border-b border-[#E5E7EB] bg-white py-10">
        <div className="mx-auto max-w-[1280px] space-y-3 px-4 sm:px-6 lg:px-8">
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-9 w-64" />
          <SkeletonBlock className="h-4 w-80 max-w-full" />
        </div>
      </div>
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <DirectoryCardSkeleton key={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}

