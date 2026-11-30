import { Plus } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { SiteFaq } from "@/lib/types";

export function FaqAccordion({ faqs }: { faqs: SiteFaq[] }) {
  if (faqs.length === 0) return null;

  return (
    <section id="faq" className="relative border-t border-line/60 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-4xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Questions"
          title="Good to know."
          description="Everything about the waitlist, founding rewards and what happens next."
        />

        <div className="mt-10 space-y-3">
          {faqs.map((faq, index) => (
            <details
              key={`${faq.question}-${index}`}
              className="faq-item group rounded-2xl border border-line/80 bg-card px-5 transition-colors open:border-gold/30 open:bg-[#1a1a1d] sm:px-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-left [&::-webkit-details-marker]:hidden">
                <h3 className="text-[13px] font-semibold leading-6 text-fg sm:text-sm">
                  {faq.question}
                </h3>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-elevated text-muted transition-colors group-open:border-gold/40 group-open:text-gold">
                  <Plus className="faq-plus h-4 w-4 transition-transform duration-200" aria-hidden="true" />
                </span>
              </summary>
              <div className="pb-5 pr-10 text-[13px] leading-7 text-muted">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
