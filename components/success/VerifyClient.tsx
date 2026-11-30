"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { RetrieveRegistration } from "@/components/success/RetrieveRegistration";
import { secondaryButton } from "@/components/ui/buttonStyles";

export function VerifyClient() {
  const router = useRouter();
  const started = useRef(false);
  const [state, setState] = useState<"verifying" | "success" | "error" | "missing">(
    "verifying",
  );
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) {
      setState("missing");
      return;
    }

    void (async () => {
      try {
        const response = await fetch("/api/v1/waitlist/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const payload = await response.json();

        if (!response.ok) {
          setState("error");
          setMessage(
            payload?.error?.message ||
              "This verification link is invalid or has expired.",
          );
          return;
        }

        setState("success");
        window.setTimeout(() => {
          router.replace("/success");
        }, 700);
      } catch {
        setState("error");
        setMessage("Could not reach the server. Please try again.");
      }
    })();
  }, [router]);

  return (
    <div className="mx-auto max-w-lg py-8">
      <div className="rounded-2xl border border-line bg-card p-6 text-center sm:p-8">
        {state === "verifying" ? (
          <>
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-gold" aria-hidden="true" />
            <h1 className="mt-4 font-display text-xl font-bold text-fg">
              Verifying your registration…
            </h1>
            <p className="mt-2 text-[12px] text-muted">This will only take a moment.</p>
          </>
        ) : null}

        {state === "success" ? (
          <>
            <CheckCircle2 className="mx-auto h-8 w-8 text-ok" aria-hidden="true" />
            <h1 className="mt-4 font-display text-xl font-bold text-fg">
              Email verified.
            </h1>
            <p className="mt-2 text-[12px] text-muted">Taking you to your registration…</p>
          </>
        ) : null}

        {state === "error" ? (
          <>
            <AlertTriangle className="mx-auto h-8 w-8 text-warn" aria-hidden="true" />
            <h1 className="mt-4 font-display text-xl font-bold text-fg">
              We could not verify this link.
            </h1>
            <p className="mt-2 text-[12px] leading-6 text-muted">{message}</p>
          </>
        ) : null}

        {state === "missing" ? (
          <>
            <AlertTriangle className="mx-auto h-8 w-8 text-warn" aria-hidden="true" />
            <h1 className="mt-4 font-display text-xl font-bold text-fg">
              No verification token found.
            </h1>
            <p className="mt-2 text-[12px] leading-6 text-muted">
              Open the link from your email, or request a new one below.
            </p>
          </>
        ) : null}
      </div>

      {state === "error" || state === "missing" ? (
        <div className="mt-5">
          <RetrieveRegistration />
        </div>
      ) : null}

      <div className="mt-6 text-center">
        <Link href="/" className={`${secondaryButton} text-[10px]`}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to GLOWRATIO
        </Link>
      </div>
    </div>
  );
}
