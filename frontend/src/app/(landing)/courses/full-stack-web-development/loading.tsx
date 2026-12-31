export default function CourseLandingLoading() {
  return (
    <div className="min-h-screen bg-[#F9FAF9] dark:bg-[#121519]">
      <div className="border-b border-[#E5E7EB] bg-white dark:border-[#282E38] dark:bg-[#141920]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <div className="h-6 w-48 animate-pulse rounded-full bg-[#EEF3EE] dark:bg-[#1A281F]" />
              <div className="h-12 w-3/4 animate-pulse rounded-lg bg-[#F3F4F6] dark:bg-[#222730]" />
              <div className="h-5 w-full animate-pulse rounded-md bg-[#F3F4F6] dark:bg-[#222730]" />
              <div className="h-5 w-2/3 animate-pulse rounded-md bg-[#F3F4F6] dark:bg-[#222730]" />
              <div className="flex gap-3 pt-4">
                <div className="h-11 w-44 animate-pulse rounded-lg bg-[#6B8F71]/30" />
                <div className="h-11 w-36 animate-pulse rounded-lg bg-[#F3F4F6] dark:bg-[#222730]" />
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="mx-auto h-64 w-full max-w-[460px] animate-pulse rounded-[16px] bg-[#F3F4F6] dark:bg-[#1A1E24]" />
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-7 w-48 animate-pulse rounded-md bg-[#E5E7EB] dark:bg-[#222730]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-[12px] border border-[#E5E7EB] bg-white dark:border-[#282E38] dark:bg-[#1A1E24]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
