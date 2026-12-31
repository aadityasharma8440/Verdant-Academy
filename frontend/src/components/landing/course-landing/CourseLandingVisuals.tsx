import React from "react";
import { Globe, Lock, Sparkles } from "lucide-react";

interface PreviewProps {
  courseTitle?: string;
  techNames?: string[];
}

/**
 * Clean, lightweight Python code editor visual for the Python Programming landing hero.
 */
export function PythonEditorPreview({ courseTitle }: PreviewProps) {
  return (
    <div
      aria-label={`Code editor preview for ${courseTitle || "Python Programming"}`}
      className="relative mx-auto w-full max-w-[460px] rounded-[16px] border border-[#282E38] bg-[#0F1419] p-4 text-left shadow-xl sm:p-5"
    >
      {/* Window chrome */}
      <div className="mb-4 flex items-center justify-between border-b border-[#1E2630] pb-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#EAB308]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]/80" />
        </div>
        <span className="rounded-md bg-[#1A222B] px-2.5 py-0.5 font-mono text-[11px] text-[#9CA3AF]">
          main.py
        </span>
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#2E4436] bg-[#1A281F] font-mono text-[11px] font-bold text-[#7FA886]">
          PY
        </span>
      </div>

      {/* Code snippet */}
      <pre className="overflow-x-auto font-mono text-[12px] leading-6 text-[#E5E7EB] sm:text-[13px]">
        <code>
          <span className="mr-4 select-none text-[#4B5563]">1</span>
          <span className="text-[#7FA886]">def</span>{" "}
          <span className="text-[#93C5FD]">greet</span>(name):{"\n"}
          <span className="mr-4 select-none text-[#4B5563]">2</span>
          {"    "}
          <span className="text-[#7FA886]">return</span>{" "}
          <span className="text-[#FDE68A]">f&quot;Hello, &#123;name&#125;!&quot;</span>
          {"\n"}
          <span className="mr-4 select-none text-[#4B5563]">3</span>
          {"\n"}
          <span className="mr-4 select-none text-[#4B5563]">4</span>
          skills = [<span className="text-[#FDE68A]">&quot;Logic&quot;</span>,{" "}
          <span className="text-[#FDE68A]">&quot;Data&quot;</span>,{" "}
          <span className="text-[#FDE68A]">&quot;Projects&quot;</span>]{"\n"}
          <span className="mr-4 select-none text-[#4B5563]">5</span>
          <span className="text-[#7FA886]">for</span> i, skill{" "}
          <span className="text-[#7FA886]">in</span>{" "}
          <span className="text-[#93C5FD]">enumerate</span>(skills, 1):{"\n"}
          <span className="mr-4 select-none text-[#4B5563]">6</span>
          {"    "}
          <span className="text-[#93C5FD]">print</span>(
          <span className="text-[#FDE68A]">
            f&quot;&#123;i&#125;. Mastering &#123;skill&#125;&quot;
          </span>
          )
        </code>
      </pre>

      {/* Output bar */}
      <div className="mt-4 flex items-center justify-between rounded-[10px] border border-[#222B35] bg-[#141A21] px-3 py-2 font-mono text-[11px]">
        <span className="text-[#7FA886]">&gt; Hello, Learner!</span>
        <span className="text-[#6B7280]">Python 3</span>
      </div>
    </div>
  );
}

/**
 * Clean, lightweight browser preview visual for the Full-Stack Web Development landing hero.
 */
export function WebBrowserPreview({ courseTitle, techNames = [] }: PreviewProps) {
  const displayPills = techNames.slice(0, 3);

  return (
    <div
      aria-label={`Browser preview for ${courseTitle || "Full-Stack Web Development"}`}
      className="relative mx-auto w-full max-w-[460px] overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-white shadow-xl dark:border-[#282E38] dark:bg-[#141920]"
    >
      {/* Browser chrome */}
      <div className="flex items-center gap-2 border-b border-[#E5E7EB] bg-[#F9FAF9] px-4 py-2.5 dark:border-[#282E38] dark:bg-[#0F1419]">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#EAB308]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]/80" />
        </div>
        <div className="flex flex-1 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] text-[#6B7280] dark:border-[#282E38] dark:bg-[#1A1E24] dark:text-[#9CA3AF]">
          <Lock className="h-3 w-3 text-[#6B8F71]" />
          <span className="truncate">corecraftlearn.app/project</span>
        </div>
        <Globe className="h-3.5 w-3.5 text-[#6B7280]" />
      </div>

      {/* Inside browser mockup */}
      <div className="grid grid-cols-12 gap-3 p-4 sm:p-5">
        <div className="col-span-6 flex flex-col justify-between rounded-[10px] border border-[#D5E1D7] bg-[#EEF3EE] p-3.5 dark:border-[#2E4436] dark:bg-[#1A281F]">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-[#3B5941] dark:bg-[#121519] dark:text-[#7FA886]">
              <Sparkles className="h-2.5 w-2.5" />
              Live App
            </span>
            <p className="mt-2.5 text-sm font-bold leading-snug text-[#1F2937] dark:text-[#F3F4F6]">
              Build Modern Web Apps
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              Responsive UI, REST APIs, database &amp; deployment.
            </p>
          </div>
          {displayPills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {displayPills.map((name) => (
                <span
                  key={name}
                  className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#374151] dark:bg-[#121519] dark:text-[#D1D5DB]"
                >
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="col-span-6 flex flex-col gap-2.5">
          <div className="h-20 rounded-[10px] bg-gradient-to-br from-[#6B8F71]/35 via-[#9AB39F]/30 to-[#2F4835]/30 p-3 dark:from-[#2E4436] dark:via-[#1F3126] dark:to-[#121519]">
            <div className="h-2 w-12 rounded-full bg-white/70 dark:bg-white/25" />
            <div className="mt-2 h-2 w-20 rounded-full bg-white/50 dark:bg-white/15" />
            <div className="mt-4 flex gap-1.5">
              <span className="h-5 w-10 rounded-md bg-[#6B8F71]/60" />
              <span className="h-5 w-10 rounded-md bg-white/60 dark:bg-white/15" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-[8px] border border-[#E5E7EB] bg-[#F9FAF9] p-2.5 dark:border-[#282E38] dark:bg-[#1A1E24]">
              <div className="h-1.5 w-8 rounded-full bg-[#6B8F71]/60" />
              <div className="mt-1.5 h-1.5 w-12 rounded-full bg-[#E5E7EB] dark:bg-[#282E38]" />
            </div>
            <div className="rounded-[8px] border border-[#E5E7EB] bg-[#F9FAF9] p-2.5 dark:border-[#282E38] dark:bg-[#1A1E24]">
              <div className="h-1.5 w-8 rounded-full bg-[#6B8F71]/60" />
              <div className="mt-1.5 h-1.5 w-10 rounded-full bg-[#E5E7EB] dark:bg-[#282E38]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
