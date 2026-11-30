"use client";

import { useState } from "react";
import { Loader2, Mail, ShieldCheck } from "lucide-react";
import { primaryButton } from "@/components/ui/buttonStyles";

export function RetrieveRegistration({ initialEmail = "" }: { initialEmail?: string }) {
  const [email, setEmail] = useState(initialEmail);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [devUrl, setDevUrl] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;

    setStatus("sending");
    setMessage(null);
    setDevUrl(null);

    try {
      const response = await fetch("/api/v1/waitlist/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const payload = await response.json();

      if (!response.ok) {
        setStatus("error");
        setMessage(payload?.error?.message || "Could not send a verification link.");
        return;
      }

      setStatus("sent");
      setMessage(
        "If that email is on the waitlist, a single-use verification link is on its way. Check your inbox and spam folder.",
      );
      if (payload?.data?.devVerificationUrl) {
        setDevUrl(payload.data.devVerificationUrl);
      }
    } catch {
      setStatus("error");
      setMessage("Could not reach the server. Please try again.");
    }
  };

  return (
    <div className="rounded-2xl border border-line bg-card p-6 sm:p-7">
      <div className="flex items-center gap-2 text-gold">
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        <span className="text-[9px] font-semibold uppercase tracking-[0.16em]">
          Secure retrieval
        </span>
      </div>
      <h2 className="mt-3 font-display text-xl font-bold text-fg">
        Retrieve your registration
      </h2>
      <p className="mt-2 text-[12px] leading-6 text-muted">
        Enter the email you registered with. We will send a single-use confirmation link so you
        can view your position and reward details.
      </p>

      <form onSubmit={submit} className="mt-5">
        <label
          htmlFor="retrieve-email"
          className="mb-1.5 block text-[9px] font-semibold uppercase tracking-[0.13em] text-muted"
        >
          Email address
        </label>
        <input
          id="retrieve-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-line bg-[#101012] px-4 py-3 text-[13px] text-fg outline-none transition placeholder:text-muted/40 focus:border-gold/60 focus:ring-1 focus:ring-gold/25"
        />

        <button
          type="submit"
          disabled={status === "sending"}
          className={`${primaryButton} mt-3 w-full`}
        >
          {status === "sending" ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Mail className="h-4 w-4" aria-hidden="true" />
          )}
          {status === "sending" ? "Sending…" : "Send verification link"}
        </button>
      </form>

      {message ? (
        <p
          className={`mt-4 rounded-xl border p-3 text-[11px] leading-5 ${
            status === "error"
              ? "border-warn/30 bg-warn/[0.06] text-warn"
              : "border-ok/25 bg-ok/[0.05] text-ok"
          }`}
        >
          {message}
        </p>
      ) : null}

      {devUrl ? (
        <a
          href={devUrl}
          className="mt-3 block break-all rounded-xl border border-gold/25 bg-gold/[0.05] p-3 text-[10px] font-semibold text-gold underline underline-offset-2"
        >
          Development mode: open your verification link
        </a>
      ) : null}
    </div>
  );
}
