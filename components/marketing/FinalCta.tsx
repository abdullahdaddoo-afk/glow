import Link from "next/link";
import { ArrowRight, Crown, Sparkles } from "lucide-react";
import { primaryButton } from "@/components/ui/buttonStyles";
import { formatNumber } from "@/lib/utils/dates";
import type { CampaignSnapshot, SiteContent } from "@/lib/types";

export function FinalCta({
  snapshot,
  content,
  showCounter = true,
}: {
  snapshot: CampaignSnapshot | null;
  content: SiteContent;
  showCounter?: boolean;
}) {
  const campaign = snapshot?.campaign ?? null;
  const waitlistOpen = snapshot?.waitlistEnabled ?? true;

  let status = "The general waitlist is open.";
  if (campaign?.isLive) {
    status = showCounter
      ? `${formatNumber(campaign.remaining)} of ${formatNumber(campaign.maximumRewards)} founding places remaining.`
      : "Founding rewards are active while positions last.";
  } else if (campaign?.status === "SOLD_OUT") {
    status = "Founding rewards are fully claimed. The general waitlist is open.";
  } else if (campaign?.status === "SCHEDULED") {
    status = "Founding registration opens soon. Join the waitlist to be notified.";
  } else if (!waitlistOpen) {
    status = "The waitlist is currently closed.";
  }

  return (
    <section className="relative overflow-hidden border-t border-line/60 py-20 sm:py-24">
      <div className="absolute inset-0 bg-radial-gold opacity-70" aria-hidden="true" />
      <div
        className="absolute left-1/2 top-1/2 h-[300px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.07] blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-4xl px-5 text-center lg:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.06] px-3.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-gold">
          <Crown className="h-3 w-3" aria-hidden="true" />
          {campaign?.isLive ? "Founding 1000 · live" : "Early access"}
        </div>

        <h2 className="mt-6 font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-fg sm:text-4xl lg:text-[3rem]">
          {content.finalCtaHeading}
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-7 text-muted">
          {content.finalCtaDescription}
        </p>

        {waitlistOpen ? (
          <Link href="/#join" className={`${primaryButton} mt-8 px-8 py-4`}>
            {campaign?.isLive ? content.finalCtaButton : "Join the waitlist"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : null}

        <p className="mt-5 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-muted">
          <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          {status}
        </p>
      </div>
    </section>
  );
}
