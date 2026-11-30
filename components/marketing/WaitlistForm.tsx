"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Gift,
  Loader2,
  LockKeyhole,
  Mail,
} from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validation/waitlist";
import { primaryButton } from "@/components/ui/buttonStyles";
import { cn } from "@/lib/utils/cn";
import type { PublicCampaign } from "@/lib/types";

type FormValues = z.input<typeof registerSchema>;

const inputClass =
  "w-full rounded-xl border border-line bg-[#101012] px-4 py-3 text-[13px] text-fg outline-none transition placeholder:text-muted/40 focus:border-gold/60 focus:ring-1 focus:ring-gold/25";
const labelClass =
  "mb-1.5 block text-[9px] font-semibold uppercase tracking-[0.13em] text-muted";
const errorClass = "mt-1.5 text-[10px] text-warn";

const EMPTY_DEFAULTS: FormValues = {
  email: "",
  firstName: "",
  country: "",
  gender: "",
  discoverySource: "",
  marketingConsent: false,
  referralCode: "",
  website: "",
  utmSource: "",
  utmMedium: "",
  utmCampaign: "",
  utmContent: "",
  utmTerm: "",
  landingPage: "",
};

export function WaitlistForm({
  campaign,
  waitlistEnabled,
  showCounter = true,
}: {
  campaign: PublicCampaign | null;
  waitlistEnabled: boolean;
  showCounter?: boolean;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [emailExists, setEmailExists] = useState(false);
  const [retrieving, setRetrieving] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [devVerificationUrl, setDevVerificationUrl] = useState<string | null>(null);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [referralValid, setReferralValid] = useState<boolean | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    setError,
    getValues,
  } = useForm<FormValues, unknown, RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: EMPTY_DEFAULTS,
    mode: "onBlur",
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setValue("landingPage", window.location.href);
    setValue("utmSource", params.get("utm_source") ?? "");
    setValue("utmMedium", params.get("utm_medium") ?? "");
    setValue("utmCampaign", params.get("utm_campaign") ?? "");
    setValue("utmContent", params.get("utm_content") ?? "");
    setValue("utmTerm", params.get("utm_term") ?? "");

    let storedCode = params.get("ref") ?? "";
    try {
      storedCode = storedCode || localStorage.getItem("glow_ref") || "";
    } catch {
      // Storage can be unavailable in private browsing modes.
    }

    if (/^GLOW-[A-Z0-9]{5}$/i.test(storedCode)) {
      const code = storedCode.toUpperCase();
      setReferralCode(code);
      setValue("referralCode", code);
      try {
        localStorage.setItem("glow_ref", code);

        const trackingKey = `glow_ref_tracked_${code}`;
        if (!sessionStorage.getItem(trackingKey)) {
          sessionStorage.setItem(trackingKey, "1");
          void fetch("/api/v1/referral/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              code,
              landingPage: window.location.href,
              source: params.get("utm_source") ?? undefined,
              utmSource: params.get("utm_source") ?? undefined,
              utmMedium: params.get("utm_medium") ?? undefined,
              utmCampaign: params.get("utm_campaign") ?? undefined,
            }),
          }).catch(() => undefined);
        }
      } catch {
        // Ignore storage errors.
      }

      void fetch("/api/v1/referral/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
        .then((response) => response.json())
        .then((payload) => setReferralValid(Boolean(payload?.data?.valid)))
        .catch(() => setReferralValid(null));
    }
  }, [setValue]);

  const onSubmit = async (values: RegisterInput) => {
    setServerError(null);
    setEmailExists(false);
    setVerifyMessage(null);
    setDevVerificationUrl(null);

    try {
      const response = await fetch("/api/v1/waitlist/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = await response.json();

      if (!response.ok) {
        if (payload?.error?.code === "EMAIL_EXISTS") {
          setEmailExists(true);
        }

        const details = payload?.error?.details as
          | Array<{ path: string; message: string }>
          | undefined;
        if (details) {
          for (const issue of details) {
            if (
              [
                "email",
                "firstName",
                "country",
                "gender",
                "discoverySource",
                "marketingConsent",
              ].includes(issue.path)
            ) {
              setError(issue.path as Path<FormValues>, { message: issue.message });
            }
          }
        }

        setServerError(
          payload?.error?.message || "We could not complete your registration.",
        );
        return;
      }

      try {
        localStorage.removeItem("glow_ref");
      } catch {
        // Ignore.
      }

      router.push("/success");
      router.refresh();
    } catch {
      setServerError(
        "Could not reach the server. Check your connection and try again.",
      );
    }
  };

  const retrieveRegistration = async () => {
    const email = getValues("email");
    if (!email) {
      setError("email", { message: "Enter the email you registered with." });
      return;
    }

    setRetrieving(true);
    setVerifyMessage(null);
    setDevVerificationUrl(null);

    try {
      const response = await fetch("/api/v1/waitlist/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const payload = await response.json();

      if (!response.ok) {
        setVerifyMessage(
          payload?.error?.message || "Could not send a verification link.",
        );
        return;
      }

      setVerifyMessage(
        "If that email is on the list, a secure verification link is on its way. Check your inbox and spam folder.",
      );
      if (payload?.data?.devVerificationUrl) {
        setDevVerificationUrl(payload.data.devVerificationUrl);
      }
    } catch {
      setVerifyMessage("Could not reach the server. Please try again.");
    } finally {
      setRetrieving(false);
    }
  };

  if (!waitlistEnabled) {
    return (
      <div className="rounded-2xl border border-line bg-card p-8 text-center">
        <LockKeyhole className="mx-auto h-7 w-7 text-muted" aria-hidden="true" />
        <h3 className="mt-3 font-display text-xl font-bold text-fg">
          The waitlist is currently closed.
        </h3>
        <p className="mt-2 text-[13px] leading-6 text-muted">
          We are preparing the next stage of GLOWRATIO. Follow our social channels for updates.
        </p>
      </div>
    );
  }

  const rewardAvailable = Boolean(campaign?.isLive);
  const soldOut = campaign?.status === "SOLD_OUT";
  const submitLabel = rewardAvailable
    ? "Claim your early access"
    : soldOut
      ? "Join the general waitlist"
      : "Join the waitlist";

  return (
    <div className="rounded-2xl border border-line bg-card p-5 sm:p-7">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold/20 bg-gold/[0.08]">
          <Gift className="h-4.5 w-4.5 text-gold" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-fg">Join the early access list</h3>
          <p className="mt-1 text-[11px] leading-5 text-muted">
            {rewardAvailable && campaign?.nextRewardLabel
              ? showCounter
                ? `Founding reward available: ${campaign.nextRewardLabel}. ${campaign.remaining} places left.`
                : `Founding reward available: ${campaign.nextRewardLabel}.`
              : soldOut
                ? "Founding rewards are fully claimed. The general waitlist is still open."
                : "Be first to hear when GLOWRATIO launches. No payment required."}
          </p>
        </div>
      </div>

      {referralCode ? (
        <div
          className={cn(
            "mb-4 rounded-xl border px-3.5 py-2.5 text-[11px]",
            referralValid === false
              ? "border-line bg-elevated text-muted"
              : "border-gold/25 bg-gold/[0.06] text-gold",
          )}
        >
          {referralValid === false
            ? `Referral code ${referralCode} was not recognised, but you can still join.`
            : `A friend invited you with ${referralCode}. Your registration will be attributed to them.`}
        </div>
      ) : null}

      {serverError ? (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-warn/30 bg-warn/[0.07] p-3 text-[11px] leading-5 text-warn">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      ) : null}

      {emailExists ? (
        <div className="mb-4 rounded-xl border border-gold/25 bg-gold/[0.05] p-3.5">
          <p className="text-[11px] font-semibold text-fg">
            Looks like this email is already registered.
          </p>
          <p className="mt-1 text-[10px] leading-5 text-muted">
            Verify your email to securely view your registration and reward details.
          </p>
          <button
            type="button"
            onClick={retrieveRegistration}
            disabled={retrieving}
            className="mt-2.5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-gold hover:text-gold-soft disabled:opacity-50"
          >
            {retrieving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Retrieve my registration
          </button>
        </div>
      ) : null}

      {verifyMessage ? (
        <div className="mb-4 rounded-xl border border-ok/25 bg-ok/[0.06] p-3 text-[10px] leading-5 text-ok">
          {verifyMessage}
          {devVerificationUrl ? (
            <a
              href={devVerificationUrl}
              className="mt-2 block break-all font-semibold text-gold underline underline-offset-2"
            >
              Development mode: open verification link
            </a>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="space-y-4">
          <div>
            <label htmlFor="waitlist-email" className={labelClass}>
              Email address <span className="text-gold">*</span>
            </label>
            <input
              id="waitlist-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={inputClass}
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email?.message ? (
              <p className={errorClass}>{errors.email.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="waitlist-first-name" className={labelClass}>
                First name <span className="text-muted/50">(optional)</span>
              </label>
              <input
                id="waitlist-first-name"
                type="text"
                autoComplete="given-name"
                placeholder="Alex"
                className={inputClass}
                {...register("firstName")}
              />
              {errors.firstName?.message ? (
                <p className={errorClass}>{errors.firstName.message}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="waitlist-country" className={labelClass}>
                Country <span className="text-muted/50">(optional)</span>
              </label>
              <input
                id="waitlist-country"
                type="text"
                autoComplete="country-name"
                placeholder="United Kingdom"
                className={inputClass}
                {...register("country")}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="waitlist-gender" className={labelClass}>
                Gender <span className="text-muted/50">(optional)</span>
              </label>
              <select id="waitlist-gender" className={inputClass} {...register("gender")}>
                <option value="">Prefer not to say</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label htmlFor="waitlist-source" className={labelClass}>
                How did you find us? <span className="text-muted/50">(optional)</span>
              </label>
              <select
                id="waitlist-source"
                className={inputClass}
                {...register("discoverySource")}
              >
                <option value="">Select one</option>
                <option value="TikTok">TikTok</option>
                <option value="Instagram">Instagram</option>
                <option value="YouTube">YouTube</option>
                <option value="Facebook">Facebook</option>
                <option value="Friend">A friend</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-[10px] leading-5 text-muted">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-line accent-[#F5D547]"
              {...register("marketingConsent")}
            />
            <span>
              Send me occasional launch updates. I can unsubscribe at any time. I understand I am
              joining a pre-launch waiting list, not placing an order.
            </span>
          </label>

          <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="waitlist-website">Website</label>
            <input
              id="waitlist-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              {...register("website")}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(primaryButton, "mt-5 w-full py-4")}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Saving your place…
            </>
          ) : (
            <>
              {submitLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>

        <p className="mt-3 flex items-center justify-center gap-1.5 text-[9px] text-muted/70">
          <CheckCircle2 className="h-3 w-3 text-ok" aria-hidden="true" />
          No facial photographs required. No payment required.
        </p>

        <p className="mt-4 text-center text-[9px] leading-5 text-muted/60">
          By joining you agree to our{" "}
          <Link href="/terms" className="text-muted underline underline-offset-2 hover:text-fg">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-muted underline underline-offset-2 hover:text-fg">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </div>
  );
}
