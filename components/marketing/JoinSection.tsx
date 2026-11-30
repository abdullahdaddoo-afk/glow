import { CheckCircle2, ScanFace, ShieldCheck, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WaitlistForm } from "@/components/marketing/WaitlistForm";
import { FinalCta } from "@/components/marketing/FinalCta";
import { formatNumber } from "@/lib/utils/dates";
import type { CampaignSnapshot, SiteContent } from "@/lib/types";

const BENEFITS = [
  "Founding-member reward while positions remain",
  "First access when the app launches",
  "Your own referral link to invite friends",
  "No facial photos or payment on this site",
];

export function JoinSection({
  snapshot,
  content,
  showCounter = true,
  showFinalCta = true,
}: {
  snapshot: CampaignSnapshot | null;
  content: SiteContent;
  showCounter?: boolean;
  showFinalCta?: boolean;
}) {
  const campaign = snapshot?.campaign ?? null;
  const waitlistEnabled = snapshot?.waitlistEnabled ?? true;

  return (
    <>
      <section id="join" className="relative border-t border-line/60 py-20 sm:py-28">
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:px-8">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Early access"
              title={
                <>
                  Two minutes now.
                  <span className="text-gold-gradient"> First access later.</span>
                </>
              }
              description="Join the GLOWRATIO pre-launch list. We will only ask for your email and a few optional details — never your face photographs."
            />

            <ul className="mt-8 space-y-3">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-[13px] text-muted">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  {benefit}
                </li>
              ))}
            </ul>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line/80 bg-card p-4">
                <div className="flex items-center gap-2 text-gold">
                  <ScanFace className="h-4 w-4" aria-hidden="true" />
                  <span className="text-[9px] font-semibold uppercase tracking-[0.14em]">
                    Founding 1000
                  </span>
                </div>
                <p className="mt-2 text-[12px] leading-5 text-muted">
                  {campaign?.isLive
                    ? showCounter
                      ? `${formatNumber(campaign.remaining)} rewarded positions remain.`
                      : "Founding rewards are active while positions last."
                    : "Founding rewards are not currently active."}
                </p>
              </div>
              <div className="rounded-xl border border-line/80 bg-card p-4">
                <div className="flex items-center gap-2 text-gold">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span className="text-[9px] font-semibold uppercase tracking-[0.14em]">
                    Private by design
                  </span>
                </div>
                <p className="mt-2 text-[12px] leading-5 text-muted">
                  No biometric data is collected on this pre-launch website.
                </p>
              </div>
            </div>

            <p className="mt-6 flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-muted/70">
              <Sparkles className="h-3.5 w-3.5 text-gold/70" aria-hidden="true" />
              {snapshot
                ? showCounter
                  ? `${formatNumber(snapshot.stats.totalRegistrations)} registrations and counting`
                  : "Live registration database connected"
                : "Live registration count is temporarily unavailable"}
            </p>
          </div>

          <WaitlistForm
            campaign={campaign}
            waitlistEnabled={waitlistEnabled}
            showCounter={showCounter}
          />
        </div>
      </section>

      {showFinalCta ? (
        <FinalCta snapshot={snapshot} content={content} showCounter={showCounter} />
      ) : null}
    </>
  );
}
