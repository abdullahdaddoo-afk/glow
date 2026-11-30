"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, ArrowRight, Loader2, LockKeyhole } from "lucide-react";
import { primaryButton } from "@/components/ui/buttonStyles";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/v1/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = await response.json();

      if (!response.ok) {
        setError(payload?.error?.message || "Login failed.");
        setLoading(false);
        return;
      }

      window.location.href = "/admin";
    } catch {
      setError("Could not reach the server. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold/20 bg-gold/[0.08]">
          <LockKeyhole className="h-5 w-5 text-gold" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-fg">
          Admin sign in
        </h1>
        <p className="mt-2 text-[11px] leading-5 text-muted">
          This area is restricted to GLOWRATIO administrators. All actions are audit logged.
        </p>

        {error ? (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-warn/30 bg-warn/[0.06] p-3 text-[11px] leading-5 text-warn">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        ) : null}

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-[9px] font-semibold uppercase tracking-[0.12em] text-muted"
            >
              Email address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-line bg-[#101012] px-3.5 py-3 text-[12px] text-fg outline-none focus:border-gold/60 focus:ring-1 focus:ring-gold/20"
            />
          </div>
          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-[9px] font-semibold uppercase tracking-[0.12em] text-muted"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-line bg-[#101012] px-3.5 py-3 text-[12px] text-fg outline-none focus:border-gold/60 focus:ring-1 focus:ring-gold/20"
            />
          </div>

          <button type="submit" disabled={loading} className={`${primaryButton} w-full`}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            )}
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>

      <div className="mt-5 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[10px] text-muted hover:text-fg"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden="true" />
          Back to website
        </Link>
      </div>
    </div>
  );
}
