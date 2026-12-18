"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { BecomeInstructorForm } from "@/components/auth/BecomeInstructorForm";
import { useAuth } from "@/providers/AuthProvider";
import { resendVerificationApi } from "@/lib/services/auth.service";
import { loginSchema, type LoginFormValues } from "@/validations";
import { cn } from "@/lib/utils";

type InstructorAuthMode = "login" | "apply";

export function InstructorLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromParam = searchParams.get("from");

  const [mode, setMode] = useState<InstructorAuthMode>("login");
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [otpEmail, setOtpEmail] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [rememberForOtp, setRememberForOtp] = useState(true);
  const [resendingOtp, setResendingOtp] = useState(false);

  const { user, loginWithCredentials, verifyOtpWithEmail, logoutDemo } = useAuth();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: true },
  });

  const handleModeSwitch = (nextMode: InstructorAuthMode) => {
    setMode(nextMode);
    setAuthError(null);
  };

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    setAuthError(null);
    try {
      const loggedUser = await loginWithCredentials({
        email: values.email,
        password: values.password,
        role: "instructor",
        rememberMe: values.rememberMe,
      });

      if (!loggedUser) {
        setOtpEmail(values.email.trim());
        setRememberForOtp(Boolean(values.rememberMe));
        setOtpCode("");
        return;
      }

      const instructorDest =
        fromParam && !fromParam.includes("/login")
          ? fromParam
          : "/instructor/dashboard";

      if (loggedUser.mustChangePassword) {
        router.push("/instructor/change-password");
      } else {
        router.push(instructorDest);
      }
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (user) {
    const dashboardTarget =
      user.role === "admin"
        ? "/admin/dashboard"
        : user.role === "instructor"
          ? user.mustChangePassword
            ? "/instructor/change-password"
            : "/instructor/dashboard"
          : "/student/dashboard";

    return (
      <div className="mx-auto max-w-xl space-y-6 rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-6">
          <div className="flex items-center gap-4">
            <Image
              src={user.avatar}
              alt={user.name}
              width={56}
              height={56}
              className="h-14 w-14 rounded-full border border-[#D5E1D7] bg-[#EEF3EE] object-cover"
            />
            <div>
              <Badge variant="success" className="mb-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Active Session
              </Badge>
              <h2 className="text-xl font-bold text-[#1F2937]">{user.name}</h2>
              <p className="text-sm text-[#6B7280]">
                {user.email} · Role:{" "}
                <span className="font-semibold capitalize text-[#3B5941]">
                  {user.role}
                </span>
              </p>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={logoutDemo}>
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Button asChild className="flex-1">
            <Link href={dashboardTarget}>
              Open {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back to Website</Link>
          </Button>
        </div>
      </div>
    );
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpEmail || otpCode.trim().length !== 6) return;
    setSubmitting(true);
    setAuthError(null);
    try {
      const verifiedUser = await verifyOtpWithEmail({
        email: otpEmail,
        otp: otpCode.trim(),
        rememberMe: rememberForOtp,
      });
      const instructorDest =
        fromParam && !fromParam.includes("/login")
          ? fromParam
          : "/instructor/dashboard";
      router.push(
        verifiedUser.mustChangePassword
          ? "/instructor/change-password"
          : instructorDest
      );
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : "Invalid OTP code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!otpEmail || resendingOtp) return;
    setResendingOtp(true);
    try {
      await resendVerificationApi(otpEmail);
      toast.success(`New 6-digit OTP sent to ${otpEmail}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to resend OTP.");
    } finally {
      setResendingOtp(false);
    }
  };

  if (otpEmail && !user) {
    return (
      <div className="mx-auto max-w-md space-y-5 rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-xs sm:p-8">
        <div className="space-y-1.5">
          <Badge variant="outline" className="border-[#D5E1D7] bg-[#EEF3EE] text-[#3B5941]">
            Email Verification Required
          </Badge>
          <h2 className="text-xl font-bold text-[#1F2937]">
            Enter 6-Digit Email OTP
          </h2>
          <p className="text-sm text-[#6B7280]">
            We sent a 6-digit verification code to{" "}
            <strong className="text-[#1F2937]">{otpEmail}</strong>.
          </p>
        </div>

        {authError && (
          <div className="flex items-start gap-2.5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#DC2626]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="instructor-login-otp">6-Digit OTP</Label>
            <Input
              id="instructor-login-otp"
              inputMode="numeric"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              className="text-center font-mono text-lg tracking-[0.4em]"
              autoFocus
            />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={submitting || otpCode.length !== 6}
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            Verify OTP &amp; Sign In
          </Button>
        </form>

        <div className="flex items-center justify-between pt-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setOtpEmail(null);
              setAuthError(null);
            }}
            className="font-medium text-[#6B7280] hover:text-[#1F2937]"
          >
            &larr; Back to Login
          </button>
          <button
            type="button"
            disabled={resendingOtp}
            onClick={() => void handleResendOtp()}
            className="font-semibold text-[#6B8F71] hover:underline disabled:opacity-50"
          >
            {resendingOtp ? "Sending..." : "Resend OTP"}
          </button>
        </div>
      </div>
    );
  }

  const isApply = mode === "apply";

  return (
    <div className="relative w-full overflow-hidden rounded-[22px] border border-[#E5E7EB] bg-white shadow-[0_24px_60px_-15px_rgba(31,41,55,0.12)] lg:min-h-[680px]">
      {/* Left Half: Instructor Sign In */}
      <div
        className={cn(
          "w-full transition-all duration-700 ease-in-out lg:absolute lg:inset-y-0 lg:left-0 lg:w-1/2",
          isApply
            ? "hidden lg:block lg:translate-x-[20%] lg:opacity-0 lg:pointer-events-none lg:z-0"
            : "block lg:translate-x-0 lg:opacity-100 lg:pointer-events-auto lg:z-10"
        )}
      >
        <div className="flex h-full flex-col justify-center space-y-5 p-6 sm:p-10">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E1D7] bg-[#EEF3EE] px-3 py-1 text-xs font-semibold text-[#2F4835]">
              <GraduationCap className="h-3.5 w-3.5" />
              Instructor Portal
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#1F2937]">
              Instructor Sign In
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Sign in with your instructor account to manage courses, upload classes, and publish exams.
            </p>
          </div>

          {authError && !isApply && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm text-[#DC2626]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="flex-1">{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="instructor-email">Instructor Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                <Input
                  id="instructor-email"
                  type="email"
                  autoComplete="email"
                  placeholder="instructor@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className="pl-9"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-[#DC2626]">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="instructor-password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#6B8F71] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <PasswordInput
                id="instructor-password"
                autoComplete="current-password"
                placeholder="••••••••"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-[#DC2626]">{errors.password.message}</p>
              )}
            </div>

            <Controller
              control={control}
              name="rememberMe"
              render={({ field }) => (
                <label className="flex cursor-pointer items-center gap-2 text-xs text-[#374151]">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  Keep me signed in
                </label>
              )}
            />

            <Button
              type="submit"
              disabled={submitting}
              className="h-10 w-full gap-2 bg-[#6B8F71] text-white hover:bg-[#587A5E]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Sign In as Instructor
                </>
              )}
            </Button>
          </form>

          <GoogleSignInButton role="instructor" fromParam={fromParam} />

          <div className="space-y-2.5 border-t border-[#E5E7EB] pt-4 text-center text-xs text-[#6B7280]">
            <p>
              Want to join our teaching staff?{" "}
              <button
                type="button"
                onClick={() => handleModeSwitch("apply")}
                className="font-semibold text-[#6B8F71] hover:underline"
              >
                Apply to become an instructor →
              </button>
            </p>
            <p>
              Looking for Student Login?{" "}
              <Link href="/login" className="font-semibold text-[#6B8F71] hover:underline">
                Go to Student Sign In →
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right Half: Become an Instructor Application */}
      <div
        className={cn(
          "w-full transition-all duration-700 ease-in-out lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2",
          isApply
            ? "block lg:translate-x-0 lg:opacity-100 lg:pointer-events-auto lg:z-10"
            : "hidden lg:block lg:-translate-x-[20%] lg:opacity-0 lg:pointer-events-none lg:z-0"
        )}
      >
        <div className="h-full max-h-[720px] overflow-y-auto p-3 sm:p-5 [&>div]:border-0 [&>div]:p-3 [&>div]:shadow-none">
          <div className="px-3 pb-2 lg:hidden">
            <button
              type="button"
              onClick={() => handleModeSwitch("login")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B8F71] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Instructor Login
            </button>
          </div>
          <BecomeInstructorForm />
        </div>
      </div>

      {/* Sliding Overlay Panel (Desktop Split Animation: Instructor Login <-> Become Instructor) */}
      <div
        className={cn(
          "pointer-events-auto absolute top-0 left-1/2 z-20 hidden h-full w-1/2 overflow-hidden transition-transform duration-700 ease-in-out lg:block",
          isApply ? "-translate-x-full" : "translate-x-0"
        )}
      >
        <div
          className={cn(
            "relative -left-full flex h-full w-[200%] bg-gradient-to-br from-[#2F4835] via-[#3B5941] to-[#6B8F71] text-white transition-transform duration-700 ease-in-out",
            isApply ? "translate-x-1/2" : "translate-x-0"
          )}
        >
          {/* Left Overlay Side (Visible when Become Instructor is active -> switch back to Instructor Login) */}
          <div
            className={cn(
              "flex h-full w-1/2 flex-col items-center justify-center px-10 text-center transition-transform duration-700 ease-in-out",
              isApply ? "translate-x-0" : "-translate-x-[20%]"
            )}
          >
            <div className="mb-6 w-full max-w-[260px] overflow-hidden rounded-[16px] border border-white/20 bg-white/10 p-2.5 shadow-lg backdrop-blur-xs">
              <Image
                src="/images/auth/auth-welcome.svg"
                alt="CoreCraft Instructor Workspace"
                width={320}
                height={240}
                className="h-auto w-full rounded-[10px]"
              />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
              <GraduationCap className="h-3.5 w-3.5" />
              Instructor Portal
            </span>
            <h3 className="mt-4 text-2xl font-bold tracking-tight text-white">
              Already an Instructor?
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/85">
              Sign in to manage your published courses, upload recorded lessons, and review student exam performance.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleModeSwitch("login")}
              className="mt-6 h-10 gap-2 rounded-full border-white/40 bg-white/15 px-6 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:bg-[#EEF3EE] hover:text-[#2F4835] dark:hover:bg-[#233728] dark:hover:text-white"
            >
              Sign In as Instructor
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Right Overlay Side (Visible when Instructor Login is active -> switch to Become Instructor) */}
          <div
            className={cn(
              "flex h-full w-1/2 flex-col items-center justify-center px-10 text-center transition-transform duration-700 ease-in-out",
              isApply ? "translate-x-[20%]" : "translate-x-0"
            )}
          >
            <div className="mb-6 w-full max-w-[260px] overflow-hidden rounded-[16px] border border-white/20 bg-white/10 p-2.5 shadow-lg backdrop-blur-xs">
              <Image
                src="/images/auth/auth-welcome.svg"
                alt="Teach on CoreCraft"
                width={320}
                height={240}
                className="h-auto w-full rounded-[10px]"
              />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
              <Sparkles className="h-3.5 w-3.5" />
              Teach on CoreCraft
            </span>
            <h3 className="mt-4 text-2xl font-bold tracking-tight text-white">
              Want to Teach With Us?
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/85">
              Apply to become a CoreCraft instructor, share your real-world expertise, and earn with structured courses.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleModeSwitch("apply")}
              className="mt-6 h-10 gap-2 rounded-full border-white/40 bg-white/15 px-6 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:bg-[#EEF3EE] hover:text-[#2F4835] dark:hover:bg-[#233728] dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Apply to Become Instructor
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
