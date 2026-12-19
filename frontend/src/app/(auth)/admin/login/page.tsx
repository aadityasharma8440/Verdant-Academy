import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { AdminCommandStage } from "@/components/auth/AdminCommandStage";
import { AdminLoginForm } from "@/components/auth/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Login | CoreCraft",
  description:
    "Restricted administrative sign in for CoreCraft platform management.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#090E0B] text-[#F3F4F6]">
      {/* Subtle Background Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(127, 168, 134, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(127, 168, 134, 0.25) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 left-1/4 h-[460px] w-[460px] rounded-full bg-[#6B8F71]/18 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-1/4 bottom-0 h-[380px] w-[380px] rounded-full bg-[#3B5941]/22 blur-[110px]"
      />

      {/* Minimal Top Command Bar */}
      <header className="relative z-20 border-b border-white/10 bg-[#090E0B]/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo className="[&_span]:text-white [&_span_span:last-child]:text-[#A0AD68]" />
            <span className="hidden items-center gap-1.5 rounded-full border border-[#7FA886]/35 bg-[#1A281F]/80 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#C3D39A] sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A0AD68]" />
              Console Active · TLS
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#E5E7EB] transition-colors hover:border-[#7FA886]/50 hover:bg-[#1A281F] hover:text-white sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 text-[#A0AD68]" />
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main 3D Live Command Stage */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1120px] items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <AdminCommandStage>
          <Suspense fallback={null}>
            <AdminLoginForm />
          </Suspense>
        </AdminCommandStage>
      </main>
    </div>
  );
}
