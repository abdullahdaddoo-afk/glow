import Link from "next/link";
import { ArrowRight, CheckCircle2, ScanFace, Sparkles } from "lucide-react";
import { MotionReveal } from "@/components/marketing/MotionReveal";
import { PhoneMockup } from "@/components/marketing/PhoneMockup";
import {
  primaryButton,
  secondaryButton,
} from "@/components/ui/buttonStyles";
import type { SiteContent } from "@/lib/types";

const CHIPS = ["Facial symmetry", "Eye analysis", "Personal routines"];

export function Hero({ content }: { content: SiteContent }) {
  return (
    <section id="top" className="relative overflow-hidden pb-20 pt-32 sm:pt-40 lg:pb-28">
      <div className="absolute inset-0 -z-10 bg-radial-gold" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-grid [mask-image:linear-gradient(to_bottom,black,transparent_78%)]" aria-hidden="true" />
      <div
        className="absolute left-1/2 top-24 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gold/[0.055] blur-3xl"
        aria-hidden="true"
      />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-16 px-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8">
        <div className="text-center lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.06] px-3.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-gold">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold" />
            </span>
            {content.heroBadge}
            <Sparkles className="h-3 w-3" aria-hidden="true" />
          </div>

          <h1 className="mt-7 font-display text-[2.55rem] font-extrabold leading-[1.02] tracking-[-0.035em] text-fg sm:text-[3.6rem] lg:text-[4.15rem]">
            {content.heroHeading}
            <span className="mt-1 block text-gold-gradient">
              {content.heroHeadingAccent}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-[15px] leading-7 text-muted sm:text-[17px] sm:leading-8 lg:mx-0">
            {content.heroDescription}
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
            <Link href="/#join" className={primaryButton}>
              {content.primaryCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/#features" className={secondaryButton}>
              <ScanFace className="h-4 w-4 text-gold" aria-hidden="true" />
              {content.secondaryCta}
            </Link>
          </div>

          <div className="mt-5 flex flex-col items-center justify-center gap-2 text-[11px] text-muted sm:flex-row sm:gap-6 lg:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              No payment required.
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              Exclusive founding-member rewards.
            </span>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            {CHIPS.map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-line/80 bg-white/[0.02] px-3 py-1.5 text-[10px] font-medium tracking-wide text-muted"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>

        <MotionReveal className="relative" delay={0.1}>
          <PhoneMockup />
        </MotionReveal>
      </div>
    </section>
  );
}
