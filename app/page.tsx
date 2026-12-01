import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Header } from "@/components/marketing/Header";
import { Hero } from "@/components/marketing/Hero";
import { FoundingSection } from "@/components/marketing/FoundingSection";
import { Features } from "@/components/marketing/Features";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { AppPreview } from "@/components/marketing/AppPreview";
import { Transformations } from "@/components/marketing/Transformations";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { JoinSection } from "@/components/marketing/JoinSection";
import { FinalCta } from "@/components/marketing/FinalCta";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { getCachedSiteSettings } from "@/lib/settings/cached";
import { getCampaignSnapshotCached } from "@/lib/campaign/snapshot-safe";
import type { SiteContent } from "@/lib/types";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const settings = await getCachedSiteSettings();
  const content = settings.content;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: settings.brandName,
        url: settings.websiteUrl || undefined,
        description: settings.seo.description,
      },
      {
        "@type": "WebSite",
        name: settings.brandName,
        url: settings.websiteUrl || undefined,
        description: settings.seo.description,
      },
      {
        "@type": "FAQPage",
        mainEntity: content.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Header
        announcement={content.announcement}
        logoUrl={settings.logoUrl}
        brandName={settings.brandName}
      />

      <main>
        <div id="top">
          <Suspense fallback={<JoinSkeleton />}>
            <JoinLive showCounter={settings.campaignDisplaySettings.showCounter} />
          </Suspense>
        </div>

        <Hero content={content} />
        {settings.campaignDisplaySettings.showFoundingSection ? (
          <Suspense fallback={<FoundingSkeleton />}>
            <FoundingLive
              content={content}
              showCounter={settings.campaignDisplaySettings.showCounter}
            />
          </Suspense>
        ) : null}
        <Features content={content} />
        <HowItWorks />
        <AppPreview />
        <Transformations />
        <FaqAccordion faqs={content.faqs} />
        {settings.campaignDisplaySettings.showFinalCta ? (
          <Suspense fallback={null}>
            <FinalCtaLive
              content={content}
              showCounter={settings.campaignDisplaySettings.showCounter}
            />
          </Suspense>
        ) : null}
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}

async function FoundingLive({
  content,
  showCounter,
}: {
  content: SiteContent;
  showCounter: boolean;
}) {
  await connection();
  const snapshot = await getCampaignSnapshotCached();
  return (
    <FoundingSection
      snapshot={snapshot}
      content={content}
      showCounter={showCounter}
    />
  );
}

async function JoinLive({ showCounter }: { showCounter: boolean }) {
  await connection();
  const snapshot = await getCampaignSnapshotCached();
  return <JoinSection snapshot={snapshot} showCounter={showCounter} />;
}

async function FinalCtaLive({
  content,
  showCounter,
}: {
  content: SiteContent;
  showCounter: boolean;
}) {
  await connection();
  const snapshot = await getCampaignSnapshotCached();
  return <FinalCta snapshot={snapshot} content={content} showCounter={showCounter} />;
}

function FoundingSkeleton() {
  return (
    <section className="border-y border-line/60 bg-[#0d0d10] py-20 sm:py-24">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 lg:grid-cols-2 lg:px-8">
        <div>
          <div className="h-6 w-32 animate-pulse rounded-full bg-elevated" />
          <div className="mt-5 h-10 w-4/5 animate-pulse rounded-lg bg-elevated" />
          <div className="mt-4 h-4 w-3/5 animate-pulse rounded bg-elevated" />
        </div>
        <div className="rounded-3xl border border-line bg-card p-7">
          <div className="h-4 w-40 animate-pulse rounded bg-elevated" />
          <div className="mt-4 h-12 w-2/3 animate-pulse rounded-lg bg-elevated" />
          <div className="mt-5 h-2.5 w-full animate-pulse rounded-full bg-elevated" />
          <p className="mt-5 text-[10px] uppercase tracking-[0.14em] text-muted/60">
            Loading live campaign status…
          </p>
        </div>
      </div>
    </section>
  );
}

function JoinSkeleton() {
  return (
    <section className="border-t border-line/60 py-20 sm:py-28">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 lg:grid-cols-2 lg:px-8">
        <div>
          <div className="h-4 w-32 animate-pulse rounded bg-elevated" />
          <div className="mt-5 h-10 w-4/5 animate-pulse rounded-lg bg-elevated" />
          <div className="mt-4 h-4 w-2/3 animate-pulse rounded bg-elevated" />
        </div>
        <div className="rounded-2xl border border-line bg-card p-7">
          <div className="h-5 w-48 animate-pulse rounded bg-elevated" />
          <div className="mt-6 space-y-4">
            <div className="h-12 w-full animate-pulse rounded-xl bg-elevated" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-12 animate-pulse rounded-xl bg-elevated" />
              <div className="h-12 animate-pulse rounded-xl bg-elevated" />
            </div>
            <div className="h-12 w-full animate-pulse rounded-xl bg-elevated" />
          </div>
          <p className="mt-5 text-[10px] uppercase tracking-[0.14em] text-muted/60">
            Loading registration form…
          </p>
        </div>
      </div>
    </section>
  );
}
