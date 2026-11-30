import {
  BarChart3,
  BookOpen,
  Eye,
  Home,
  ScanFace,
  Scissors as ScissorsIcon,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";

type IconType = ComponentType<{ className?: string; strokeWidth?: number }>;

type Preview = {
  title: string;
  icon: IconType;
  body: ReactNode;
};

function MiniHeader({ icon: Icon, label }: { icon: IconType; label: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gold/10">
          <Icon className="h-3 w-3 text-gold" strokeWidth={1.8} />
        </div>
        <span className="text-[9px] font-semibold text-fg">{label}</span>
      </div>
      <span className="h-1.5 w-1.5 rounded-full bg-gold/60" />
    </div>
  );
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[7px] text-muted">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-elevated">
        <div
          className="h-full rounded-full bg-gold/80"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

const PREVIEWS: Preview[] = [
  {
    title: "Home dashboard",
    icon: Home,
    body: (
      <div className="space-y-2">
        <div className="rounded-lg border border-gold/20 bg-gold/[0.07] p-2">
          <p className="text-[7px] uppercase tracking-[0.12em] text-gold">Today</p>
          <p className="mt-1 text-[9px] font-semibold text-fg">Your daily plan</p>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-elevated/70 p-2 text-[7px] text-muted">
          <span>Morning routine</span>
          <span className="text-gold">5 min</span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-elevated/70 p-2 text-[7px] text-muted">
          <span>Skincare · AM</span>
          <span className="text-gold">3 min</span>
        </div>
      </div>
    ),
  },
  {
    title: "Facial analysis",
    icon: ScanFace,
    body: (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between rounded-lg border border-line bg-elevated/50 p-2">
          <span className="text-[8px] font-semibold text-fg">Sample score</span>
          <span className="font-display text-lg font-extrabold text-gold">8.4</span>
        </div>
        <Bar label="Symmetry" value={84} />
        <Bar label="Jawline" value={78} />
        <Bar label="Proportions" value={81} />
      </div>
    ),
  },
  {
    title: "Eye analysis",
    icon: Eye,
    body: (
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          {["Shape", "Tilt", "Spacing", "Brows"].map((item) => (
            <div key={item} className="rounded-lg bg-elevated/70 p-2">
              <p className="text-[6px] uppercase text-muted">{item}</p>
              <p className="mt-1 text-[8px] font-semibold text-fg">Sample</p>
            </div>
          ))}
        </div>
        <div className="rounded-lg border border-gold/20 bg-gold/[0.06] p-2 text-[7px] text-gold">
          Visual guide preview
        </div>
      </div>
    ),
  },
  {
    title: "Jawline analysis",
    icon: BarChart3,
    body: (
      <div className="space-y-2">
        <div className="h-20 rounded-lg border border-line bg-[radial-gradient(circle_at_50%_30%,rgba(245,213,71,0.2),transparent_60%)] p-2">
          <svg viewBox="0 0 100 80" className="h-full w-full" aria-hidden="true">
            <path
              d="M20 18 C24 52 38 68 50 70 C62 68 76 52 80 18"
              fill="none"
              stroke="#F5D547"
              strokeWidth="1.3"
              strokeDasharray="3 2"
            />
            <path
              d="M28 30 C36 48 42 55 50 56 C58 55 64 48 72 30"
              fill="none"
              stroke="#A4A4AA"
              strokeWidth="0.8"
            />
          </svg>
        </div>
        <Bar label="Definition" value={72} />
      </div>
    ),
  },
  {
    title: "Exercise player",
    icon: TrendingUp,
    body: (
      <div className="space-y-2">
        <div className="flex h-20 items-center justify-center rounded-lg border border-line bg-elevated/60">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 bg-gold/10">
            <span className="ml-0.5 block h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-gold" />
          </div>
        </div>
        <p className="text-[8px] font-semibold text-fg">Mewing basics · 2D</p>
        <div className="h-1 rounded-full bg-elevated">
          <div className="h-full w-2/3 rounded-full bg-gold" />
        </div>
      </div>
    ),
  },
  {
    title: "Hairstyle picks",
    icon: ScissorsIcon,
    body: (
      <div className="space-y-2">
        {["Textured crop", "Soft side part", "Short layers"].map((name, i) => (
          <div
            key={name}
            className="flex items-center gap-2 rounded-lg bg-elevated/60 p-2"
          >
            <div className="h-6 w-6 rounded-md bg-gradient-to-br from-gold/30 to-elevated" />
            <div className="flex-1">
              <p className="text-[7px] font-semibold text-fg">{name}</p>
              <p className="text-[6px] text-muted">Face-shape match {92 - i * 6}%</p>
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "Weekly progress",
    icon: TrendingUp,
    body: (
      <div className="space-y-2">
        <div className="flex items-end gap-1.5 rounded-lg bg-elevated/50 p-2">
          {[30, 46, 38, 62, 58, 76, 84].map((height, index) => (
            <div
              key={index}
              className="flex-1 rounded-sm bg-gold/70"
              style={{ height: `${height * 0.6}px` }}
            />
          ))}
        </div>
        <div className="flex justify-between text-[6px] text-muted">
          <span>Week 1</span>
          <span>Week 7</span>
        </div>
        <p className="text-[7px] text-muted">Consistency: 5 of 7 days</p>
      </div>
    ),
  },
  {
    title: "Community feed",
    icon: Users,
    body: (
      <div className="space-y-2">
        {["Progress check-in", "30-day challenge", "New routine"].map((label) => (
          <div key={label} className="rounded-lg bg-elevated/60 p-2">
            <div className="flex items-center gap-1.5">
              <span className="h-4 w-4 rounded-full bg-gold/20" />
              <span className="text-[7px] font-semibold text-fg">Member</span>
            </div>
            <p className="mt-1 text-[6px] text-muted">{label}</p>
          </div>
        ))}
      </div>
    ),
  },
];

export function AppPreview() {
  return (
    <section className="relative border-t border-line/60 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            align="left"
            eyebrow="Inside the app"
            title={
              <>
                A preview of what
                <span className="text-gold-gradient"> we&apos;re building.</span>
              </>
            }
            description="Eight planned experiences, brought together in one focused space."
          />
          <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-line bg-card px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted sm:self-auto">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            Previews · coming soon
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PREVIEWS.map((preview) => {
            const Icon = preview.icon;
            return (
              <article
                key={preview.title}
                className="group rounded-2xl border border-line/80 bg-card p-3 transition hover:border-gold/30"
              >
                <div className="rounded-xl border border-line/70 bg-[#0d0d10] p-3">
                  <MiniHeader icon={Icon} label={preview.title} />
                  <div className="mt-3 min-h-[128px]">{preview.body}</div>
                </div>
                <div className="mt-3 flex items-center justify-between px-1 pb-1">
                  <span className="text-[11px] font-semibold text-fg">
                    {preview.title}
                  </span>
                  <Sparkles className="h-3 w-3 text-gold/60" aria-hidden="true" />
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-8 text-center text-[10px] uppercase tracking-[0.14em] text-muted/60">
          The mobile app is not available yet. These are illustrative previews of planned features.
        </p>
      </div>
    </section>
  );
}
