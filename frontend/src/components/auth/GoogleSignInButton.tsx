"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: "outline" | "filled_blue" | "filled_black";
      size?: "large" | "medium" | "small";
      text?: "signin_with" | "signup_with" | "continue_with";
      shape?: "rectangular" | "pill";
      width?: number;
    }
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

interface GoogleSignInButtonProps {
  role: "student" | "instructor";
  fromParam?: string | null;
  label?: string;
}

export function GoogleSignInButton({
  role,
  fromParam,
  label = "Continue with Google",
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const { loginWithGoogle } = useAuth();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

  useEffect(() => {
    if (!clientId) return;

    const initGoogle = () => {
      const idApi = window.google?.accounts?.id;
      if (!idApi || !containerRef.current) return;

      idApi.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response.credential) {
            toast.error("Google sign-in did not return a valid credential.");
            return;
          }
          setBusy(true);
          try {
            const loggedUser = await loginWithGoogle({
              credential: response.credential,
              role,
            });
            const dest =
              fromParam && !fromParam.includes("/login")
                ? fromParam
                : loggedUser.role === "instructor"
                  ? "/instructor/dashboard"
                  : loggedUser.role === "admin"
                    ? "/admin/dashboard"
                    : "/student/dashboard";

            if (loggedUser.role === "instructor" && loggedUser.mustChangePassword) {
              router.push("/instructor/change-password");
            } else {
              router.push(dest);
            }
          } catch {
            // error toast handled by AuthProvider
          } finally {
            setBusy(false);
          }
        },
      });

      containerRef.current.innerHTML = "";
      idApi.renderButton(containerRef.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: 360,
      });
      setSdkReady(true);
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existingScript) {
      existingScript.addEventListener("load", initGoogle);
      return () => existingScript.removeEventListener("load", initGoogle);
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.head.appendChild(script);
  }, [clientId, fromParam, loginWithGoogle, role, router]);

  return (
    <div className="space-y-3">
      <div className="relative flex items-center justify-center">
        <span className="w-full border-t border-[#E5E7EB]" />
        <span className="bg-white px-3 text-xs font-medium uppercase tracking-wider text-[#6B7280]">
          or
        </span>
        <span className="w-full border-t border-[#E5E7EB]" />
      </div>

      {clientId ? (
        <div className="relative flex min-h-[42px] items-center justify-center">
          <div
            ref={containerRef}
            className="flex w-full justify-center overflow-hidden rounded-[8px]"
          />
          {(!sdkReady || busy) && (
            <div className="flex items-center gap-2 text-xs text-[#6B7280]">
              <Loader2 className="h-4 w-4 animate-spin text-[#6B8F71]" />
              {busy ? "Signing in with Google..." : "Loading Google Sign-In..."}
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() =>
            toast.info(
              "Add NEXT_PUBLIC_GOOGLE_CLIENT_ID in Vercel and GOOGLE_CLIENT_ID in Render to enable Google Sign-In."
            )
          }
          className="flex h-10 w-full items-center justify-center gap-2.5 rounded-[8px] border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#1F2937] transition-colors hover:bg-[#F9FAF9]"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
            />
          </svg>
          {label}
        </button>
      )}
    </div>
  );
}
