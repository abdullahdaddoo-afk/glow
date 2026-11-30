import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";

const TRANSFORMATIONS = [
  {
    image: "/images/transformations/transformation-jawline.jpg",
    alt: "Before and after comparison showing a more defined jawline and styled hair",
    title: "Jawline & grooming",
    description: "Consistent routine, better posture and a sharper haircut.",
    timeframe: "12 weeks",
  },
  {
    image: "/images/transformations/transformation-skin.jpg",
    alt: "Before and after comparison showing clearer skin and a flattering hairstyle",
    title: "Skin clarity & hair",
    description: "A simple AM / PM skincare routine and a face-framing cut.",
    timeframe: "8 weeks",
  },
  {
    image: "/images/transformations/transformation-hair.jpg",
    alt: "Before and after comparison showing a cleaner haircut and leaner facial definition",
    title: "Definition & styling",
    description: "Targeted habits, grooming and a cleaner, structured look.",
    timeframe: "16 weeks",
  },
];

export function Transformations() {
  return (
    <section
      id="transformations"
      className="relative border-t border-line/60 py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Progress, visualized"
          title={
            <>
              Small changes.
              <span className="text-gold-gradient"> Visible over time.</span>
            </>
          }
          description="Track your progress with regular analyses and see how consistent routines add up. Before and after comparisons make the difference easy to spot."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TRANSFORMATIONS.map((item) => (
            <figure
              key={item.image}
              className="group overflow-hidden rounded-2xl border border-line/80 bg-card transition hover:border-gold/30"
            >
              <div className="relative">
                <Image
                  src={item.image}
                  alt={item.alt}
                  width={1248}
                  height={832}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="h-auto w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 grid grid-cols-2 gap-px border-t border-line/50 bg-black/40 backdrop-blur-sm">
                  <span className="py-1.5 text-center text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Before
                  </span>
                  <span className="py-1.5 text-center text-[9px] font-semibold uppercase tracking-[0.16em] text-gold">
                    After
                  </span>
                </div>
              </div>
              <figcaption className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[13px] font-semibold text-fg">{item.title}</h3>
                  <span className="shrink-0 rounded-full border border-gold/25 bg-gold/[0.07] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-gold">
                    {item.timeframe}
                  </span>
                </div>
                <p className="mt-1.5 text-[12px] leading-5 text-muted">{item.description}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-8 text-center text-[10px] uppercase tracking-[0.14em] text-muted/60">
          Illustrative previews. Individual results vary.
        </p>
      </div>
    </section>
  );
}
