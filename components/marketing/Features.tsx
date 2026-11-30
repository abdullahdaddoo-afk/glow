import type { ComponentType } from "react";
import {
  BookOpen,
  Dumbbell,
  Eye,
  ScanFace,
  Scissors,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { MotionReveal } from "@/components/marketing/MotionReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { SiteContent } from "@/lib/types";

type IconType = ComponentType<{ className?: string; strokeWidth?: number }>;

const ICONS: Record<string, IconType> = {
  "scan-face": ScanFace,
  eye: Eye,
  scissors: Scissors,
  dumbbell: Dumbbell,
  target: Target,
  "trending-up": TrendingUp,
  users: Users,
  "book-open": BookOpen,
  sparkles: Sparkles,
};

export function Features({ content }: { content: SiteContent }) {
  return (
    <section id="features" className="relative border-t border-line/60 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="What's coming"
          title={
            <>
              Everything you need to
              <span className="text-gold-gradient"> understand your features.</span>
            </>
          }
          description="A complete toolkit for analysis, styling, routines and progress — designed for both men and women."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {content.features.map((feature, index) => {
            const Icon = ICONS[feature.icon] ?? Sparkles;
            return (
              <MotionReveal
                key={feature.key}
                delay={Math.min(index * 0.04, 0.2)}
                className={index < 2 ? "lg:col-span-2" : ""}
              >
                <article className="group relative h-full overflow-hidden rounded-2xl border border-line/90 bg-card p-6 transition duration-300 hover:border-gold/35 hover:bg-[#1b1b1e]">
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold/15 bg-gold/[0.07]">
                      <Icon className="h-5 w-5 text-gold" strokeWidth={1.7} />
                    </div>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-muted/50">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-fg">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-6 text-muted">
                    {feature.description}
                  </p>

                  <ul className="mt-4 space-y-1.5">
                    {feature.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2 text-[11px] text-muted"
                      >
                        <span className="h-1 w-1 shrink-0 rounded-full bg-gold/70" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              </MotionReveal>
            );
          })}
        </div>

        <p className="mt-8 text-center text-[10px] uppercase tracking-[0.14em] text-muted/60">
          Features shown are planned for the mobile app and may evolve before launch.
        </p>
      </div>
    </section>
  );
}
