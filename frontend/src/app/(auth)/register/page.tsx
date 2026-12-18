import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Register for a free CoreCraft learner account to enroll in courses and track your learning progress.",
  openGraph: {
    title: "Create Account | CoreCraft",
    description:
      "Register for a free CoreCraft learner account.",
    type: "website",
  },
};

export default function RegisterPage() {
  return (
    <AuthShell
      badge="Join CoreCraft"
      heading="Build Practical Skills at Your Own Pace."
      description="Create a free account to save your wishlist, explore curated curricula, and unlock certificates."
    >
      <RegisterForm />
    </AuthShell>
  );
}

