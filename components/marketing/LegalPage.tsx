import Link from "next/link";
import type { ReactNode } from "react";
import { Header } from "@/components/marketing/Header";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import type { SiteSettingsView } from "@/lib/settings/service";

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export function LegalPage({
  title,
  intro,
  sections,
  settings,
  children,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
  settings: SiteSettingsView;
  children?: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <Header
        announcement={settings.content.announcement}
        logoUrl={settings.logoUrl}
        brandName={settings.brandName}
      />
      <main className="pt-28 sm:pt-32">
        <div className="mx-auto w-full max-w-3xl px-5 pb-20 lg:px-8">
          <Link
            href="/"
            className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold hover:text-gold-soft"
          >
            ← Back to GLOWRATIO
          </Link>
          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-[13px] leading-7 text-muted">{intro}</p>

          <div className="mt-10 space-y-8">
            {sections.map((section, index) => (
              <section key={section.heading}>
                <h2 className="font-display text-lg font-bold text-fg">
                  {index + 1}. {section.heading}
                </h2>
                {section.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-2.5 text-[12px] leading-6 text-muted"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets?.length ? (
                  <ul className="mt-3 space-y-1.5">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex gap-2 text-[12px] leading-6 text-muted"
                      >
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold/70" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          {children}

          <div className="mt-12 rounded-2xl border border-line bg-card p-5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-gold">
              Contact
            </p>
            <p className="mt-2 text-[12px] leading-6 text-muted">
              Questions about this page? Email{" "}
              <a
                href={`mailto:${settings.contactEmail}`}
                className="text-fg underline underline-offset-2"
              >
                {settings.contactEmail}
              </a>
              .
            </p>
          </div>
        </div>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
