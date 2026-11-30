import { ScanFace, Target, TrendingUp } from "lucide-react";
import { MotionReveal } from "@/components/marketing/MotionReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const STEPS = [
  {
    number: "01",
    title: "Analyze",
    description:
      "Upload front and side profile photographs inside the mobile app. GLOWRATIO maps your features into clear, visual insights.",
    icon: ScanFace,
    detail: "Symmetry · jawline · eyes · proportions",
  },
  {
    number: "02",
    title: "Improve",
    description:
      "Discover personalized routines, styling recommendations and educational content selected around your analysis.",
    icon: Target,
    detail: "Routines · hairstyles · grooming · skincare",
  },
  {
    number: "03",
    title: "Track",
    description:
      "Follow your progress with regular analysis and weekly comparisons, so you can see what is working over time.",
    icon: TrendingUp,
    detail: "Weekly check-ins · consistency · progress",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative border-t border-line/60 bg-[#0d0d10] py-20 sm:py-28"
    >
      <div className="absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps. One clearer picture."
          description="GLOWRATIO turns a simple set of photos into a structured plan you can actually follow."
        />

        <div className="relative mt-14 grid gap-5 lg:grid-cols-3 lg:gap-6">
          <div
            className="absolute left-[12%] right-[12%] top-9 hidden h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent lg:block"
            aria-hidden="true"
          />
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <MotionReveal key={step.number} delay={index * 0.08}>
                <article className="relative flex h-full gap-4 rounded-2xl border border-line/80 bg-card p-5 sm:p-6 lg:block">
                  <div className="relative z-10 flex shrink-0 flex-col items-center lg:items-start">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/25 bg-[#121214] shadow-[0_0_30px_-12px_rgba(245,213,71,0.5)]">
                      <Icon className="h-6 w-6 text-gold" strokeWidth={1.7} />
                    </div>
                    <span className="mt-3 font-display text-[10px] font-bold tracking-[0.2em] text-gold/70">
                      STEP {step.number}
                    </span>
                  </div>

                  <div className="min-w-0 lg:mt-5">
                    <h3 className="font-display text-xl font-bold text-fg">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-6 text-muted">
                      {step.description}
                    </p>
                    <p className="mt-4 border-t border-line/70 pt-3 text-[10px] uppercase tracking-[0.1em] text-muted/70">
                      {step.detail}
                    </p>
                  </div>
                </article>
              </MotionReveal>
            );
          })}
        </div>

        <p className="mt-8 text-center text-[10px] uppercase tracking-[0.14em] text-muted/60">
          Analysis and photo upload will happen inside the mobile app, not on this website.
        </p>
      </div>
    </section>
  );
}
