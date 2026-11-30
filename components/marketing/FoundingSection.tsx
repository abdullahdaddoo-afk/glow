import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Gift,
  Users,
} from "lucide-react";
import { primaryButton, secondaryButton } from "@/components/ui/buttonStyles";
import { formatDate, formatNumber } from "@/lib/utils/dates";
import type { CampaignSnapshot, SiteContent } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

function StatusPill({ label, tone = "gold" }: { label: string; tone?: "gold" | "muted" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em]",
        tone === "gold"
          ? "border-gold/30 bg-gold/[0.08] text-gold"
          : "border-line bg-elevated text-muted",
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", tone === "gold" ? "bg-gold" : "bg-muted")} />
      {label}
    </span>
  );
}

function Progress({ allocated, maximum }: { allocated: number; maximum: number }) {
  const percentage = maximum > 0 ? Math.min(100, Math.round((allocated / maximum) * 100)) : 0;

  return (
    <div>
      <div className="h-2.5 overflow-hidden rounded-full bg-elevated">
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,#b99a1c,#F5D547,#ffe98a)] transition-all duration-700"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-[0.1em] text-muted">
        <span>{percentage}% claimed</span>
        <span>Live database count</span>
      </div>
    </div>
  );
}

function TierList({ tiers }: { tiers: CampaignSnapshot["campaign"] extends null ? never : NonNullable<CampaignSnapshot["campaign"]>["tiers"] }) {
  return (
    <div className="space-y-2.5">
      {tiers.map((tier) => (
        <div
          key={tier.id || `${tier.startPosition}-${tier.endPosition}`}
          className="flex items-start gap-3 rounded-xl border border-line/80 bg-[#111113] p-3.5"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gold/[0.08]">
            <Gift className="h-4 w-4 text-gold" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gold">
              Positions {tier.startPosition}–{tier.endPosition}
            </p>
            <p className="mt-1 text-[13px] font-medium leading-5 text-fg">{tier.label}</p>
            {tier.rewardDescription && tier.rewardDescription !== tier.label ? (
              <p className="mt-1 text-[11px] text-muted">{tier.rewardDescription}</p>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

function UnavailableState() {
  return (
    <div className="rounded-2xl border border-line bg-card p-6 text-center">
      <Clock className="mx-auto h-6 w-6 text-muted" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold text-fg">
        Live campaign status is temporarily unavailable.
      </p>
      <p className="mt-1 text-[12px] leading-6 text-muted">
        You can still join the waitlist below. Your confirmation will show whether a founding
        place was available at the moment you registered.
      </p>
    </div>
  );
}

export function FoundingSection({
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
  const generalOpen =
    waitlistOpen && (!campaign || campaign.allowGeneralWaitlist);

  return (
    <section
      id="founding"
      className="relative overflow-hidden border-y border-line/60 bg-[#0d0d10] py-20 sm:py-24"
    >
      <div className="absolute inset-0 bg-grid opacity-35 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
      <div
        className="absolute -right-32 top-10 h-80 w-80 rounded-full bg-gold/[0.07] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-7xl px-5 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill label="Founding 1000" />
              {campaign?.isLive ? <StatusPill label="Live" /> : null}
            </div>

            <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-fg sm:text-4xl lg:text-[2.8rem] lg:leading-[1.06]">
              {content.foundingHeading}
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-7 text-muted">
              {content.foundingDescription}
            </p>

            {snapshot ? (
              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-2 text-[10px] uppercase tracking-[0.12em] text-muted">
                <Users className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                {formatNumber(snapshot.stats.totalRegistrations)} people on the list
              </div>
            ) : null}

            {showCounter ? (
              <div className="mt-8 hidden gap-6 border-t border-line/70 pt-6 sm:flex">
                <div>
                  <p className="font-display text-2xl font-extrabold text-fg">
                    {campaign ? formatNumber(campaign.maximumRewards) : "—"}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-muted">
                    Founding places
                  </p>
                </div>
                <div className="w-px bg-line" />
                <div>
                  <p className="font-display text-2xl font-extrabold text-fg">
                    {campaign ? formatNumber(campaign.remaining) : "—"}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-muted">
                    Places remaining
                  </p>
                </div>
                <div className="w-px bg-line" />
                <div>
                  <p className="font-display text-2xl font-extrabold text-fg">
                    {snapshot ? formatNumber(snapshot.stats.rewardedRegistrations) : "—"}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-muted">
                    Rewards allocated
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          <div className="rounded-3xl border border-gold/20 bg-card p-5 shadow-[0_30px_90px_-50px_rgba(245,213,71,0.45)] sm:p-7">
            {!snapshot ? (
              <UnavailableState />
            ) : !waitlistOpen ? (
              <div className="text-center">
                <Crown className="mx-auto h-7 w-7 text-muted" aria-hidden="true" />
                <h3 className="mt-3 font-display text-xl font-bold text-fg">
                  The waitlist is currently closed.
                </h3>
                <p className="mt-2 text-[13px] leading-6 text-muted">
                  We are preparing the next stage of GLOWRATIO. Follow our social channels for
                  the next opening.
                </p>
              </div>
            ) : campaign ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                      {campaign.isLive
                        ? "Founding members claimed"
                        : campaign.status === "SOLD_OUT"
                          ? "All founding places claimed"
                          : campaign.status === "SCHEDULED"
                            ? "Founding campaign opens"
                            : "Campaign status"}
                    </p>
                    {campaign.isLive || campaign.status === "SOLD_OUT" ? (
                      showCounter ? (
                        <p className="mt-2 font-display text-4xl font-extrabold tracking-tight text-fg sm:text-5xl">
                          {formatNumber(campaign.allocatedCount)}
                          <span className="ml-1 text-xl font-semibold text-muted/70">
                            / {formatNumber(campaign.maximumRewards)}
                          </span>
                        </p>
                      ) : (
                        <p className="mt-2 font-display text-2xl font-extrabold text-fg">
                          {campaign.isLive ? "Rewards active" : "Rewards fully claimed"}
                        </p>
                      )
                    ) : (
                      <p className="mt-2 font-display text-2xl font-extrabold text-fg">
                        {campaign.status === "SCHEDULED"
                          ? formatDate(campaign.startDate)
                          : "This campaign has ended"}
                      </p>
                    )}
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold/20 bg-gold/[0.07]">
                    <Crown className="h-5 w-5 text-gold" aria-hidden="true" />
                  </div>
                </div>

                {showCounter ? (
                  <div className="mt-4">
                    <Progress
                      allocated={campaign.allocatedCount}
                      maximum={campaign.maximumRewards}
                    />
                  </div>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] font-semibold text-fg">
                    {campaign.isLive
                      ? showCounter
                        ? `${formatNumber(campaign.remaining)} spots left`
                        : "Founding rewards are active"
                      : campaign.status === "SOLD_OUT"
                        ? "Founding rewards fully claimed"
                        : campaign.status === "SCHEDULED"
                          ? "Rewards begin when the campaign opens"
                          : "Founding rewards are closed"}
                  </p>
                  {campaign.isLive && campaign.nextRewardLabel ? (
                    <span className="rounded-full bg-gold px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-ink">
                      Next: {campaign.nextRewardLabel}
                    </span>
                  ) : null}
                </div>

                <div className="mt-5 border-t border-line/80 pt-5">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                    {campaign.name} rewards
                  </p>
                  <TierList tiers={campaign.tiers} />
                </div>

                <div className="mt-5 space-y-2 text-[11px] text-muted">
                  <p className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                    One reward per person and email address.
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                    Positions are allocated in registration order.
                  </p>
                </div>

                <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                  <Link
                    href={campaign.isLive ? "/#join" : generalOpen ? "/#join" : "/#join"}
                    className={cn(primaryButton, "w-full sm:w-auto")}
                  >
                    {campaign.isLive ? "Claim your founding place" : "Join the waitlist"}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  {campaign.terms ? (
                    <details className="group rounded-full border border-line px-4 py-3 text-[10px] text-muted sm:max-w-[170px]">
                      <summary className="cursor-pointer list-none text-center [&::-webkit-details-marker]:hidden">
                        Reward terms
                      </summary>
                      <p className="absolute z-20 mt-3 w-64 rounded-xl border border-line bg-elevated p-3 text-left text-[10px] leading-5 text-muted shadow-xl">
                        {campaign.terms}
                      </p>
                    </details>
                  ) : null}
                </div>
              </>
            ) : (
              <>
                <Crown className="h-6 w-6 text-gold" aria-hidden="true" />
                <h3 className="mt-3 font-display text-2xl font-extrabold text-fg">
                  The waitlist is open.
                </h3>
                <p className="mt-2 text-[13px] leading-6 text-muted">
                  There is no active founding campaign right now. Join the general waitlist and
                  we will email you when the next opportunity opens.
                </p>
                <p className="mt-4 text-sm font-semibold text-fg">
                  {formatNumber(snapshot.stats.totalRegistrations)} registrations so far
                </p>
                <Link href="/#join" className={cn(primaryButton, "mt-6 w-full")}>
                  Join the waitlist
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </>
            )}

            {snapshot && !campaign && waitlistOpen ? (
              <p className="mt-4 text-center text-[10px] uppercase tracking-[0.12em] text-muted/70">
                No founding reward is currently active.
              </p>
            ) : null}

            {generalOpen && campaign && !campaign.isLive ? (
              <p className="mt-4 text-center text-[10px] leading-5 text-muted/70">
                {campaign.isLive
                  ? ""
                  : "Registrations now join the general waitlist. Founding rewards are not active."}
              </p>
            ) : null}

            {waitlistOpen && campaign?.isLive ? (
              <p className="mt-4 text-center text-[10px] leading-5 text-muted/70">
                No payment required. Claim details appear on your success page.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
