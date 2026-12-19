"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowRight,
  Globe,
  Loader2,
  Lock,
  Mail,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { useAuth } from "@/providers/AuthProvider";
import { loginSchema, type LoginFormValues } from "@/validations";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/admin/dashboard";

  const { user, loginWithCredentials, logoutDemo } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    setAuthError(null);
    try {
      const loggedUser = await loginWithCredentials({
        email: values.email,
        password: values.password,
        role: "admin",
        rememberMe: values.rememberMe,
      });

      if (!loggedUser) return;

      if (loggedUser.role === "admin") {
        const dest =
          from && from.startsWith("/admin") && from !== "/admin/login"
            ? from
            : "/admin/dashboard";
        router.push(dest);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Authentication failed.";
      setAuthError(message);
    } finally {
      setSubmitting(false);
    }
  };

  // If already logged in as Admin, show quick redirect option
  if (user && user.role === "admin") {
    return (
      <div className="space-y-6 rounded-[18px] border border-[#7FA886]/30 bg-[#18201B]/90 p-6 backdrop-blur-md sm:p-8">
        <div className="rounded-[14px] border border-[#7FA886]/30 bg-[#1A281F] p-5 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#A0AD68]/40 bg-[#233728] text-[#C3D39A]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <Badge className="mb-2 border-[#7FA886]/40 bg-[#233728] font-mono text-[10px] uppercase tracking-wider text-[#C3D39A]">
            Active Admin Session
          </Badge>
          <h2 className="text-lg font-bold text-white">{user.name}</h2>
          <p className="mt-0.5 text-xs text-[#9CA3AF]">{user.email}</p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Button
            asChild
            className="h-10 flex-1 gap-2 bg-gradient-to-r from-[#2F4835] via-[#3B5941] to-[#6B8F71] text-white hover:brightness-110"
          >
            <Link href="/admin/dashboard">
              Open Admin Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={logoutDemo}
            className="h-10 border-white/15 bg-white/5 text-[#E5E7EB] hover:bg-white/10 hover:text-white"
          >
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#7FA886]/35 bg-[#1A281F] text-[#C3D39A] shadow-xs">
            <Shield className="h-4 w-4" />
          </span>
          <span className="rounded-full border border-[#7FA886]/30 bg-[#1A281F]/80 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C3D39A]">
            Access Level · Admin
          </span>
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-[26px]">
            Authenticate Administrator
          </h2>
          <p className="mt-1 text-sm text-[#9CA3AF]">
            Enter your authorized CoreCraft credentials to unlock the command console.
          </p>
        </div>
      </div>

      {authError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[10px] border border-[#EF4444]/40 bg-[#2E1818]/90 p-3 text-sm text-[#FCA5A5]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" />
          <span className="flex-1">{authError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="admin-email" className="text-xs font-medium uppercase tracking-wider text-[#D1D5DB]">
            Admin Email Address
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7FA886]" />
            <Input
              id="admin-email"
              type="email"
              autoComplete="email"
              placeholder="admin@corecraft.com"
              aria-invalid={Boolean(errors.email)}
              className="h-11 rounded-[10px] border-white/15 bg-[#0E1410]/80 pl-10 text-white placeholder:text-[#6B7280] focus-visible:border-[#7FA886] focus-visible:ring-[#7FA886]/40"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p className="text-xs text-[#FCA5A5]">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="admin-password" className="text-xs font-medium uppercase tracking-wider text-[#D1D5DB]">
            Master Password
          </Label>
          <PasswordInput
            id="admin-password"
            autoComplete="current-password"
            placeholder="••••••••••••"
            aria-invalid={Boolean(errors.password)}
            className="h-11 rounded-[10px] border-white/15 bg-[#0E1410]/80 text-white placeholder:text-[#6B7280] focus-visible:border-[#7FA886] focus-visible:ring-[#7FA886]/40"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-xs text-[#FCA5A5]">{errors.password.message}</p>
          )}
        </div>

        <div className="flex items-center justify-between pt-0.5 text-xs">
          <Controller
            control={control}
            name="rememberMe"
            render={({ field }) => (
              <label className="flex cursor-pointer items-center gap-2 text-[#D1D5DB]">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="border-[#7FA886]/50 data-[state=checked]:border-[#6B8F71] data-[state=checked]:bg-[#6B8F71]"
                />
                Maintain secure admin session
              </label>
            )}
          />
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className="h-11 w-full gap-2 rounded-[10px] border border-[#A0AD68]/30 bg-gradient-to-r from-[#2F4835] via-[#3B5941] to-[#6B8F71] text-sm font-semibold text-white shadow-[0_14px_32px_-10px_rgba(107,143,113,0.45)] transition-all hover:brightness-110"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying Authorization...
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" />
              Authenticate Administrator
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      {/* Security Policies Notice */}
      <div className="space-y-3 border-t border-white/10 pt-5 text-center text-xs text-[#9CA3AF]">
        <p className="flex items-center justify-center gap-1.5 rounded-[10px] border border-[#EAB308]/20 bg-[#2D2615]/50 px-3 py-2 text-[11px] text-[#FDE68A]">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#EAB308]" />
          Public registration is disabled. Authorized administrators only.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
          <Link
            href="/login"
            className="font-medium text-[#C3D39A] transition-colors hover:text-white hover:underline"
          >
            Student / Instructor Portal
          </Link>
          <span className="text-white/20">•</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-[#C3D39A] transition-colors hover:text-white hover:underline"
          >
            <Globe className="h-3.5 w-3.5" />
            Return to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
