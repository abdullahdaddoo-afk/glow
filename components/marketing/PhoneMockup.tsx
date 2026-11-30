import {
  Activity,
  BarChart3,
  ChevronRight,
  Dumbbell,
  Eye,
  Home,
  Sparkles,
  UserRound,
} from "lucide-react";

const METRICS = [
  { label: "Facial symmetry", value: 84 },
  { label: "Jawline", value: 78 },
  { label: "Eye area", value: 81 },
];

export function PhoneMockup() {
  return (
    <figure className="relative mx-auto w-full max-w-[350px]">
      <div
        className="absolute -inset-10 -z-10 rounded-full bg-gold/10 blur-3xl animate-glow-pulse"
        aria-hidden="true"
      />

      <div className="animate-float-soft">
        <div className="phone-shadow relative mx-auto w-[282px] rounded-[2.8rem] border-[7px] border-[#2b2b30] bg-[#08080a] p-[3px] sm:w-[300px]">
          <div className="relative overflow-hidden rounded-[2.35rem] bg-[#0c0c0f]">
            <div
              className="absolute left-1/2 top-2 z-20 h-[18px] w-[92px] -translate-x-1/2 rounded-full bg-black"
              aria-hidden="true"
            />
            <div className="flex items-center justify-between px-5 pb-1 pt-3 text-[9px] font-semibold text-fg/80">
              <span>9:41</span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full border border-fg/60" />
                <span className="h-2 w-3 rounded-[2px] border border-fg/60" />
                <span className="h-2 w-4 rounded-[2px] bg-fg/70" />
              </span>
            </div>

            <div className="px-4 pb-3 pt-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-gold">
                    GLOWRATIO
                  </p>
                  <p className="mt-1 font-display text-[14px] font-bold text-fg">
                    Your analysis
                  </p>
                </div>
                <div className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-elevated">
                  <UserRound className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3 rounded-2xl border border-gold/20 bg-[linear-gradient(135deg,rgba(245,213,71,0.13),rgba(23,23,25,0.2))] p-3">
                <div className="relative h-[74px] w-[74px] shrink-0">
                  <svg viewBox="0 0 100 100" className="-rotate-90" aria-hidden="true">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="#303034"
                      strokeWidth="7"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="#F5D547"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 42 * 0.84} ${2 * Math.PI * 42}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-[21px] font-extrabold leading-none text-fg">
                      8.4
                    </span>
                    <span className="mt-0.5 text-[7px] uppercase tracking-[0.16em] text-muted">
                      Sample
                    </span>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3 text-gold" aria-hidden="true" />
                    <span className="text-[8px] font-semibold uppercase tracking-[0.14em] text-gold">
                      Overall preview
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold text-fg">
                    Balanced features
                  </p>
                  <p className="mt-1 text-[9px] leading-relaxed text-muted">
                    A preview of how your analysis will look inside the app.
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2.5 rounded-2xl border border-line/80 bg-card p-3">
                {METRICS.map((metric) => (
                  <div key={metric.label}>
                    <div className="mb-1 flex items-center justify-between text-[9px]">
                      <span className="text-muted">{metric.label}</span>
                      <span className="font-semibold text-fg">{metric.value}%</span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-elevated">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-gold/50 to-gold"
                        style={{ width: `${metric.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-line/80 bg-card p-2.5">
                  <div className="flex items-center gap-1.5 text-[8px] uppercase tracking-[0.12em] text-muted">
                    <Eye className="h-3 w-3 text-gold" aria-hidden="true" />
                    Eye area
                  </div>
                  <p className="mt-1.5 text-[10px] font-semibold text-fg">
                    Neutral tilt
                  </p>
                  <p className="mt-0.5 text-[8px] text-muted">Sample insight</p>
                </div>
                <div className="rounded-xl border border-line/80 bg-card p-2.5">
                  <div className="flex items-center gap-1.5 text-[8px] uppercase tracking-[0.12em] text-muted">
                    <Activity className="h-3 w-3 text-gold" aria-hidden="true" />
                    Potential
                  </div>
                  <p className="mt-1.5 text-[10px] font-semibold text-fg">High</p>
                  <p className="mt-0.5 text-[8px] text-muted">Based on sample</p>
                </div>
              </div>

              <div className="mt-2.5 rounded-xl border border-gold/25 bg-gold/[0.07] p-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Dumbbell className="h-3 w-3 text-gold" aria-hidden="true" />
                    <span className="text-[9px] font-semibold text-fg">
                      Your next step
                    </span>
                  </div>
                  <ChevronRight className="h-3 w-3 text-gold" aria-hidden="true" />
                </div>
                <p className="mt-1 text-[9px] text-muted">
                  Mewing basics · 5 min routine
                </p>
              </div>
            </div>

            <div className="flex items-center justify-around border-t border-line/70 bg-[#0a0a0c] px-4 pb-4 pt-2.5">
              <Home className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <BarChart3 className="h-3.5 w-3.5 text-muted/50" aria-hidden="true" />
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gold">
                <Sparkles className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
              </div>
              <Eye className="h-3.5 w-3.5 text-muted/50" aria-hidden="true" />
              <UserRound className="h-3.5 w-3.5 text-muted/50" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="absolute -left-3 bottom-24 hidden rounded-xl border border-line bg-elevated/95 p-3 shadow-xl backdrop-blur sm:block">
          <p className="text-[7px] font-semibold uppercase tracking-[0.16em] text-gold">
            Your plan
          </p>
          <p className="mt-1 font-display text-[11px] font-bold text-fg">
            Week 1 · Foundations
          </p>
          <div className="mt-2 flex items-center gap-1.5">
            <span className="h-1 w-8 rounded-full bg-gold" />
            <span className="h-1 w-4 rounded-full bg-gold/30" />
            <span className="h-1 w-4 rounded-full bg-gold/30" />
          </div>
        </div>

        <div className="absolute -right-2 top-24 hidden rounded-xl border border-line bg-elevated/95 p-3 shadow-xl backdrop-blur sm:block">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gold/10">
              <Eye className="h-3 w-3 text-gold" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[7px] uppercase tracking-[0.14em] text-muted">
                Eye analysis
              </p>
              <p className="text-[10px] font-semibold text-fg">Shape & tilt</p>
            </div>
          </div>
        </div>
      </div>

      <figcaption className="mt-6 text-center text-[10px] leading-relaxed text-muted/70">
        Illustrative product preview. Sample data — not a real user analysis.
      </figcaption>
    </figure>
  );
}
