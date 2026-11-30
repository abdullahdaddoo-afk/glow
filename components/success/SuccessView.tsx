"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Gift,
  Loader2,
  RefreshCw,
  Share2,
  Sparkles,
  Ticket,
} from "lucide-react";
import { apiFetch, ClientApiError } from "@/lib/client/api";
import { primaryButton, secondaryButton } from "@/components/ui/buttonStyles";
import { formatDate } from "@/lib/utils/dates";
import { RetrieveRegistration } from "@/components/success/RetrieveRegistration";
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/marketing/SocialIcons";
import type { SafeRegistration } from "@/lib/types";

type LoadState = "loading" | "ready" | "no-session" | "error";

export function SuccessView() {
  const [state, setState] = useState<LoadState>("loading");
  const [registration, setRegistration] = useState<SafeRegistration | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState("loading");
    setError(null);
    try {
      const data = await apiFetch<{ registration: SafeRegistration }>(
        "/api/v1/waitlist/status",
      );
      setRegistration(data.registration);
      setState("ready");
    } catch (requestError) {
      if (requestError instanceof ClientApiError && requestError.status === 401) {
        setState("no-session");
        return;
      }
      setState("error");
      setError(
        requestError instanceof Error
          ? requestError.message
          : "We could not load your registration.",
      );
    }
  }, []);

  useEffect(() => {
    void load();
    setOrigin(window.location.origin);
  }, [load]);

  const referralUrl = useMemo(() => {
    if (!registration || !origin) return "";
    return `${origin}/?ref=${registration.referralCode}`;
  }, [registration, origin]);

  const shareText = useMemo(() => {
    if (!registration) return "";
    return `I just joined the GLOWRATIO early-access list. Discover your features. Unlock your potential.`;
  }, [registration]);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setShareNote("Could not copy automatically. Select the text and copy it manually.");
    }
  };

  const copyCaption = async (platform: string) => {
    await copyText(`${shareText} ${referralUrl}`, platform);
    setShareNote(`Caption copied. Paste it into your ${platform} post.`);
  };

  if (state === "loading") {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center text-center">
        <Loader2 className="h-7 w-7 animate-spin text-gold" aria-hidden="true" />
        <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-muted">
          Loading your registration…
        </p>
      </div>
    );
  }

  if (state === "no-session") {
    return (
      <div className="mx-auto grid max-w-4xl gap-6 py-8 lg:grid-cols-[1fr_1fr] lg:items-start">
        <div className="rounded-2xl border border-line bg-card p-6 sm:p-7">
          <Sparkles className="h-6 w-6 text-gold" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl font-extrabold text-fg sm:text-3xl">
            YOUR REGISTRATION IS SAFE.
          </h1>
          <p className="mt-3 text-[13px] leading-6 text-muted">
            This browser does not have an active registration session. Verify the email you
            used to securely retrieve your registration number, founding position and claim
            code.
          </p>
          <Link href="/" className={`${secondaryButton} mt-6`}>
            Back to GLOWRATIO
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <RetrieveRegistration />
      </div>
    );
  }

  if (state === "error" || !registration) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <RefreshCw className="mx-auto h-7 w-7 text-warn" aria-hidden="true" />
        <h1 className="mt-4 font-display text-2xl font-bold text-fg">
          We could not load your registration
        </h1>
        <p className="mt-2 text-[12px] leading-6 text-muted">{error}</p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <button type="button" onClick={() => void load()} className={primaryButton}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          <Link href="/" className={secondaryButton}>
            Back home
          </Link>
        </div>
        <div className="mt-8 text-left">
          <RetrieveRegistration />
        </div>
      </div>
    );
  }

  const rewarded = registration.isRewarded;
  const rewardLabel =
    registration.rewardDescription ||
    registration.rewardValue ||
    registration.rewardType;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-gold/[0.08]">
          <CheckCircle2 className="h-8 w-8 text-gold" aria-hidden="true" />
        </div>
        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
          Registration confirmed
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-fg sm:text-5xl">
          YOU ARE ON THE LIST!
        </h1>
        <p className="mt-3 text-[14px] text-muted">
          Welcome to GLOWRATIO{registration.firstName ? `, ${registration.firstName}` : ""}.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-card p-4 text-center">
          <p className="text-[9px] uppercase tracking-[0.14em] text-muted">Registration</p>
          <p className="mt-1.5 font-display text-xl font-extrabold text-fg">
            #{String(registration.registrationNumber).padStart(4, "0")}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-card p-4 text-center">
          <p className="text-[9px] uppercase tracking-[0.14em] text-muted">Status</p>
          <p className="mt-1.5 text-[13px] font-semibold text-fg">
            {rewarded ? "Founding member" : "General waitlist"}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-card p-4 text-center">
          <p className="text-[9px] uppercase tracking-[0.14em] text-muted">Joined</p>
          <p className="mt-1.5 text-[13px] font-semibold text-fg">
            {formatDate(registration.createdAt)}
          </p>
        </div>
      </div>

      {rewarded ? (
        <div className="mt-5 overflow-hidden rounded-2xl border border-gold/30 bg-[linear-gradient(135deg,rgba(245,213,71,0.12),rgba(23,23,25,0.5))]">
          <div className="p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink">
                <Crown className="h-3 w-3" aria-hidden="true" />
                Founding member
              </span>
              <span className="rounded-full border border-gold/30 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-gold">
                Position #{registration.rewardPosition}
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight text-fg sm:text-3xl">
              YOU HAVE SECURED YOUR FOUNDING MEMBER REWARD!
            </h2>
            <p className="mt-3 flex items-center gap-2 text-[15px] font-semibold text-gold">
              <Gift className="h-4 w-4" aria-hidden="true" />
              {rewardLabel}
            </p>
            {registration.rewardDescription &&
            registration.rewardDescription !== rewardLabel ? (
              <p className="mt-1 text-[12px] text-muted">{registration.rewardDescription}</p>
            ) : null}

            <div className="mt-5 rounded-xl border border-gold/25 bg-ink/40 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-gold">
                    <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                    Your claim code
                  </p>
                  <p className="mt-1.5 font-mono text-lg font-bold tracking-[0.14em] text-fg">
                    {registration.claimCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(registration.claimCode ?? "", "claim")}
                  className={`${secondaryButton} px-4 py-2.5 text-[9px]`}
                >
                  {copied === "claim" ? (
                    <Check className="h-3.5 w-3.5 text-ok" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copied === "claim" ? "Copied" : "Copy code"}
                </button>
              </div>
              <p className="mt-3 text-[10px] leading-5 text-muted">
                Keep this code safe. You will redeem it inside the GLOWRATIO app after launch.
              </p>
            </div>

            {registration.rewardTerms ? (
              <div className="mt-4 border-t border-gold/15 pt-4">
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Reward terms
                </p>
                <p className="mt-2 text-[11px] leading-6 text-muted">
                  {registration.rewardTerms}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-line bg-card p-6 sm:p-7">
          <div className="flex items-center gap-2 text-muted">
            <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
            <span className="text-[9px] font-semibold uppercase tracking-[0.14em]">
              Waitlist confirmed
            </span>
          </div>
          <h2 className="mt-3 font-display text-xl font-bold text-fg">
            YOU ARE ON OUR GENERAL WAITLIST.
          </h2>
          <p className="mt-2 text-[12px] leading-6 text-muted">
            Founding rewards are not available for this registration. You will still be among
            the first to hear about launch updates, and no payment is required.
          </p>
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-line bg-card p-6 sm:p-7">
        <div className="flex items-center gap-2">
          <Share2 className="h-4 w-4 text-gold" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-fg">
            Invite your friends
          </h2>
        </div>
        <p className="mt-2 text-[12px] leading-6 text-muted">
          Share GLOWRATIO with someone who would find it useful. Your personal referral link:
        </p>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            readOnly
            value={referralUrl}
            onFocus={(event) => event.currentTarget.select()}
            aria-label="Your referral link"
            className="min-w-0 flex-1 rounded-xl border border-line bg-[#101012] px-3.5 py-3 font-mono text-[11px] text-fg outline-none focus:border-gold/50"
          />
          <button
            type="button"
            onClick={() => copyText(referralUrl, "referral")}
            className={`${primaryButton} shrink-0 px-5 py-3`}
          >
            {copied === "referral" ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copied === "referral" ? "Copied" : "Copy link"}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(referralUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-[10px] text-muted transition hover:border-gold/40 hover:text-fg"
          >
            <XIcon className="h-3.5 w-3.5" />
            X
          </a>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${referralUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-[10px] text-muted transition hover:border-gold/40 hover:text-fg"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-[10px] text-muted transition hover:border-gold/40 hover:text-fg"
          >
            <FacebookIcon className="h-3.5 w-3.5" />
            Facebook
          </a>
          <button
            type="button"
            onClick={() => void copyCaption("TikTok")}
            className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-[10px] text-muted transition hover:border-gold/40 hover:text-fg"
          >
            <TikTokIcon className="h-3.5 w-3.5" />
            TikTok caption
          </button>
          <button
            type="button"
            onClick={() => void copyCaption("Instagram")}
            className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-[10px] text-muted transition hover:border-gold/40 hover:text-fg"
          >
            <InstagramIcon className="h-3.5 w-3.5" />
            Instagram caption
          </button>
        </div>

        {shareNote ? (
          <p className="mt-3 text-[10px] text-gold">{shareNote}</p>
        ) : null}
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-card p-6">
        <h2 className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
          What happens next
        </h2>
        <ol className="mt-4 space-y-4">
          {[
            "We save your registration and send a confirmation email when email is configured.",
            "You receive launch updates at the email address you registered with.",
            "Founding members receive redemption instructions when the app is available.",
          ].map((step, index) => (
            <li key={step} className="flex gap-3 text-[12px] leading-6 text-muted">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold/[0.06] font-display text-[10px] font-bold text-gold">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link href="/" className={primaryButton}>
          Back to GLOWRATIO
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <p className="mt-6 text-center text-[10px] leading-5 text-muted/60">
        No payment is required. This page shows only your own registration details.
      </p>
    </div>
  );
}
