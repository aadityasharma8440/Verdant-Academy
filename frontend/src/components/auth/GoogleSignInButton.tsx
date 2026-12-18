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
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
          {label}
        </button>
      )}
    </div>
  );
}
