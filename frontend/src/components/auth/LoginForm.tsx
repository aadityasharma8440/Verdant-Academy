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
  Shield,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { useAuth } from "@/providers/AuthProvider";
import { resendVerificationApi } from "@/lib/services/auth.service";
import { loginSchema, type LoginFormValues } from "@/validations";
import { cn } from "@/lib/utils";

type PortalRole = "student" | "instructor";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role");
  const fromParam = searchParams.get("from");

  const initialRole: PortalRole =
    roleParam === "instructor" ? "instructor" : "student";

  const [selectedRole, setSelectedRole] = useState<PortalRole | null>(null);
  const activeRole: PortalRole = selectedRole ?? initialRole;
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [otpEmail, setOtpEmail] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [rememberForOtp, setRememberForOtp] = useState(true);
  const [resendingOtp, setResendingOtp] = useState(false);

  const { user, loginWithCredentials, verifyOtpWithEmail, logoutDemo } = useAuth();

  const studentForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: true },
  });

  const instructorForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: true },
  });

  const handleRoleTabChange = (role: PortalRole) => {
    setSelectedRole(role);
    setAuthError(null);
  };

  const submitCredentials = async (values: LoginFormValues, role: PortalRole) => {
    setSubmitting(true);
    setAuthError(null);
    try {
      const loggedUser = await loginWithCredentials({
        email: values.email,
        password: values.password,
        role,
        rememberMe: values.rememberMe,
      });

      if (!loggedUser) {
        setOtpEmail(values.email.trim());
        setRememberForOtp(Boolean(values.rememberMe));
        setOtpCode("");
        return;
      }

      const studentDest =
        fromParam && !fromParam.includes("/login")
          ? fromParam
          : "/student/dashboard";
      const instructorDest =
        fromParam && !fromParam.includes("/login")
          ? fromParam
          : "/instructor/dashboard";

      if (loggedUser.role === "student") {
        router.push(studentDest);
      } else if (loggedUser.role === "instructor") {
        if (loggedUser.mustChangePassword) {
          router.push("/instructor/change-password");
        } else {
          router.push(instructorDest);
        }
      } else if (loggedUser.role === "admin") {
        router.push("/admin/dashboard");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed.";
      setAuthError(msg);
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

    const isStudentUnverified = user.role === "student" && !user.emailVerified;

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
              <div className="mb-1.5 flex items-center gap-2">
                <Badge variant="success">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Active Session
                </Badge>
                {isStudentUnverified && (
                  <Badge className="border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]">
                    <AlertTriangle className="mr-1 h-3 w-3" />
                    Unverified
                  </Badge>
                )}
              </div>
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

        {isStudentUnverified && (
          <div className="rounded-[12px] border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#B45309]">
                  Email Verification Pending
                </p>
                <p className="mt-1 leading-relaxed">
                  Please verify your email address to unlock certificate issuing, progress verification, and course completion badges.
                </p>
              </div>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="shrink-0 border-[#F59E0B] text-[#B45309] hover:bg-[#FEF3C7]"
              >
                <Link href={`/verify-email?email=${encodeURIComponent(user.email)}`}>
                  Verify Now
                </Link>
              </Button>
            </div>
          </div>
        )}

        <div className="rounded-[12px] border border-[#D5E1D7] bg-[#EEF3EE] p-4 text-sm text-[#374151]">
          <p className="font-semibold text-[#1F2937]">
            Assigned Workspace: {user.role.toUpperCase()}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#374151]">
            You are signed in with assigned {user.role} permissions. Role switching is disabled in accordance with CoreCraft role-based access control.
          </p>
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
      const studentDest =
        fromParam && !fromParam.includes("/login") ? fromParam : "/student/dashboard";
      const instructorDest =
        fromParam && !fromParam.includes("/login") ? fromParam : "/instructor/dashboard";
      if (verifiedUser.role === "student") {
        router.push(studentDest);
      } else if (verifiedUser.role === "instructor") {
        router.push(
          verifiedUser.mustChangePassword ? "/instructor/change-password" : instructorDest
        );
      } else {
        router.push("/admin/dashboard");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid OTP code.";
      setAuthError(msg);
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
            <strong className="text-[#1F2937]">{otpEmail}</strong>. Enter it below to verify your real email and sign in.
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
            <Label htmlFor="login-otp">6-Digit OTP</Label>
            <Input
              id="login-otp"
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

  const renderPanelForm = (panelRole: PortalRole) => {
    const form = panelRole === "student" ? studentForm : instructorForm;
    const isActive = activeRole === panelRole;
    const emailId = `auth-email-${panelRole}`;
    const passId = `auth-password-${panelRole}`;

    return (
      <div className="flex h-full flex-col justify-center space-y-5 p-6 sm:p-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6B8F71]">
            {panelRole === "student" ? "Student Portal" : "Instructor Portal"}
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#1F2937]">
            {panelRole === "student" ? "Student Sign In" : "Instructor Sign In"}
          </h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            {panelRole === "student"
              ? "Access your enrolled courses, classes, and certificates."
              : "Manage courses, upload classes, quizzes, and student progress."}
          </p>
        </div>

        {/* Mobile / Tablet Role Tabs */}
        <div className="grid grid-cols-2 gap-2 rounded-[10px] border border-[#E5E7EB] bg-[#F9FAF9] p-1.5 lg:hidden">
          <button
            type="button"
            onClick={() => handleRoleTabChange("student")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-[8px] py-2 text-sm font-semibold transition-all",
              activeRole === "student"
                ? "bg-[#6B8F71] text-white shadow-xs"
                : "text-[#6B7280] hover:bg-white hover:text-[#1F2937]"
            )}
          >
            <User className="h-4 w-4" />
            <span>Student</span>
          </button>
          <button
            type="button"
            onClick={() => handleRoleTabChange("instructor")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-[8px] py-2 text-sm font-semibold transition-all",
              activeRole === "instructor"
                ? "bg-[#6B8F71] text-white shadow-xs"
                : "text-[#6B7280] hover:bg-white hover:text-[#1F2937]"
            )}
          >
            <GraduationCap className="h-4 w-4" />
            <span>Instructor</span>
          </button>
        </div>

        {authError && isActive && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm text-[#DC2626]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="flex-1">{authError}</span>
          </div>
        )}

        <form
          onSubmit={form.handleSubmit((vals) => submitCredentials(vals, panelRole))}
          noValidate
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor={emailId}>
              {panelRole === "student" ? "Student Email" : "Instructor Email"}
            </Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <Input
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder={
                  panelRole === "student"
                    ? "student@example.com"
                    : "instructor@example.com"
                }
                aria-invalid={Boolean(form.formState.errors.email)}
                className="pl-9"
                {...form.register("email")}
              />
            </div>
            {form.formState.errors.email && (
              <p className="text-xs text-[#DC2626]">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor={passId}>Password</Label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[#6B8F71] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id={passId}
              autoComplete="current-password"
              placeholder="••••••••"
              aria-invalid={Boolean(form.formState.errors.password)}
              {...form.register("password")}
            />
            {form.formState.errors.password && (
              <p className="text-xs text-[#DC2626]">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between text-xs">
            <Controller
              control={form.control}
              name="rememberMe"
              render={({ field }) => (
                <label className="flex cursor-pointer items-center gap-2 text-[#374151]">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  Keep me signed in
                </label>
              )}
            />
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="h-10 w-full gap-2 bg-[#6B8F71] text-white hover:bg-[#587A5E]"
          >
            {submitting && isActive ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Sign In as {panelRole === "student" ? "Student" : "Instructor"}
              </>
            )}
          </Button>
        </form>

        <GoogleSignInButton role={panelRole} fromParam={fromParam} />

        <div className="space-y-2.5 border-t border-[#E5E7EB] pt-4 text-center">
          {panelRole === "student" ? (
            <p className="text-sm text-[#6B7280]">
              Don&apos;t have a student account yet?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#6B8F71] hover:underline"
              >
                Create Account
              </Link>
            </p>
          ) : (
            <p className="text-xs text-[#6B7280]">
              Want to join our teaching staff?{" "}
              <Link
                href="/become-instructor"
                className="font-semibold text-[#6B8F71] hover:underline"
              >
                Apply to become an instructor →
              </Link>
            </p>
          )}

          <div className="border-t border-[#F3F4F6] pt-2">
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 text-xs text-[#6B7280] hover:text-[#1F2937] hover:underline"
            >
              <Shield className="h-3.5 w-3.5 text-[#374151]" />
              Administrator Sign In Portal →
            </Link>
          </div>
        </div>
      </div>
    );
  };

  const isInstructor = activeRole === "instructor";

  return (
    <div className="relative w-full overflow-hidden rounded-[22px] border border-[#E5E7EB] bg-white shadow-[0_24px_60px_-15px_rgba(31,41,55,0.12)] lg:min-h-[640px]">
      {/* Left Half: Student Login Form */}
      <div
        className={cn(
          "w-full transition-all duration-700 ease-in-out lg:absolute lg:inset-y-0 lg:left-0 lg:w-1/2",
          isInstructor
            ? "hidden lg:block lg:translate-x-[20%] lg:opacity-0 lg:pointer-events-none lg:z-0"
            : "block lg:translate-x-0 lg:opacity-100 lg:pointer-events-auto lg:z-10"
        )}
      >
        {renderPanelForm("student")}
      </div>

      {/* Right Half: Instructor Login Form */}
      <div
        className={cn(
          "w-full transition-all duration-700 ease-in-out lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2",
          isInstructor
            ? "block lg:translate-x-0 lg:opacity-100 lg:pointer-events-auto lg:z-10"
            : "hidden lg:block lg:-translate-x-[20%] lg:opacity-0 lg:pointer-events-none lg:z-0"
        )}
      >
        {renderPanelForm("instructor")}
      </div>

      {/* Sliding Overlay Panel (Desktop Split Animation) */}
      <div
        className={cn(
          "pointer-events-auto absolute top-0 left-1/2 z-20 hidden h-full w-1/2 overflow-hidden transition-transform duration-700 ease-in-out lg:block",
          isInstructor ? "-translate-x-full" : "translate-x-0"
        )}
      >
        <div
          className={cn(
            "relative -left-full flex h-full w-[200%] bg-gradient-to-br from-[#2F4835] via-[#3B5941] to-[#6B8F71] text-white transition-transform duration-700 ease-in-out",
            isInstructor ? "translate-x-1/2" : "translate-x-0"
          )}
        >
          {/* Left Overlay Side (Visible when Instructor Login is active -> switch back to Student) */}
          <div
            className={cn(
              "flex h-full w-1/2 flex-col items-center justify-center px-10 text-center transition-transform duration-700 ease-in-out",
              isInstructor ? "translate-x-0" : "-translate-x-[20%]"
            )}
          >
            <div className="mb-6 w-full max-w-[260px] overflow-hidden rounded-[16px] border border-white/20 bg-white/10 p-2.5 backdrop-blur-xs shadow-lg">
              <Image
                src="/images/auth/auth-welcome.svg"
                alt="CoreCraft Student Workspace"
                width={320}
                height={240}
                className="h-auto w-full rounded-[10px]"
              />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
              <User className="h-3.5 w-3.5" />
              Student Portal
            </span>
            <h3 className="mt-4 text-2xl font-bold tracking-tight text-white">
              Learning on CoreCraft?
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/85">
              Switch to the Student Portal to continue watching your classes, ask AI Tutor, and earn certificates.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleRoleTabChange("student")}
              className="mt-6 h-10 gap-2 rounded-full border-white/40 bg-white/15 px-6 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:bg-white hover:text-[#2F4835]"
            >
              Switch to Student Login
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Right Overlay Side (Visible when Student Login is active -> switch to Instructor) */}
          <div
            className={cn(
              "flex h-full w-1/2 flex-col items-center justify-center px-10 text-center transition-transform duration-700 ease-in-out",
              isInstructor ? "translate-x-[20%]" : "translate-x-0"
            )}
          >
            <div className="mb-6 w-full max-w-[260px] overflow-hidden rounded-[16px] border border-white/20 bg-white/10 p-2.5 backdrop-blur-xs shadow-lg">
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
              Teaching on CoreCraft?
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/85">
              Switch to the Instructor Portal to manage your courses, upload recorded lessons, and publish certification exams.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleRoleTabChange("instructor")}
              className="mt-6 h-10 gap-2 rounded-full border-white/40 bg-white/15 px-6 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:bg-white hover:text-[#2F4835]"
            >
              <ArrowLeft className="h-4 w-4" />
              Switch to Instructor Login
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
