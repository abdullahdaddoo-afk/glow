"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/client/api";
import type { SiteSettingsView } from "@/lib/settings/service";
import type {
  SiteContent,
  SiteFaq,
  SiteFeature,
  SiteFooterLink,
} from "@/lib/types";
import {
  AdminPageHeader,
  ErrorBlock,
  LoadingBlock,
  adminCard,
  adminInput,
  adminLabel,
} from "@/components/admin/ui";

function TextInput({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <div>
      <label className={adminLabel}>{label}</label>
      {multiline ? (
        <textarea
          rows={rows}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={adminInput}
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={adminInput}
        />
      )}
    </div>
  );
}

export default function AdminContentPage() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await apiFetch<{ settings: SiteSettingsView }>(
        "/api/v1/admin/settings",
      );
      setContent(data.settings.content);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load website content.",
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const update = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setContent((current) => (current ? { ...current, [key]: value } : current));
  };

  const updateFeature = (index: number, patch: Partial<SiteFeature>) => {
    setContent((current) =>
      current
        ? {
            ...current,
            features: current.features.map((feature, featureIndex) =>
              featureIndex === index ? { ...feature, ...patch } : feature,
            ),
          }
        : current,
    );
  };

  const updateFaq = (index: number, patch: Partial<SiteFaq>) => {
    setContent((current) =>
      current
        ? {
            ...current,
            faqs: current.faqs.map((faq, faqIndex) =>
              faqIndex === index ? { ...faq, ...patch } : faq,
            ),
          }
        : current,
    );
  };

  const updateFooterLink = (index: number, patch: Partial<SiteFooterLink>) => {
    setContent((current) =>
      current
        ? {
            ...current,
            footerLinks: current.footerLinks.map((link, linkIndex) =>
              linkIndex === index ? { ...link, ...patch } : link,
            ),
          }
        : current,
    );
  };

  const save = async () => {
    if (!content) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const data = await apiFetch<{ settings: SiteSettingsView }>(
        "/api/v1/admin/settings",
        { method: "PATCH", body: JSON.stringify({ content }) },
      );
      setContent(data.settings.content);
      setNotice("Website content saved and published.");
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Save failed.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (error && !content) {
    return <ErrorBlock message={error} onRetry={() => void load()} />;
  }
  if (!content) return <LoadingBlock label="Loading website content…" />;

  return (
    <div>
      <AdminPageHeader
        title="Website content"
        description="Edit the copy shown on the public homepage and footer. The active campaign supplies reward numbers and terms separately."
        actions={
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-[9px] font-bold uppercase tracking-[0.1em] text-ink hover:bg-gold-soft disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {saving ? "Saving…" : "Save content"}
          </button>
        }
      />

      {notice ? (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-ok/25 bg-ok/[0.06] px-3.5 py-2.5 text-[11px] text-ok">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {notice}
          </span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      {error ? (
        <div className="mb-4 rounded-xl border border-warn/30 bg-warn/[0.05] p-3 text-[10px] text-warn">
          {error}
        </div>
      ) : null}

      <div className="space-y-4">
        <section className={adminCard}>
          <h2 className="font-display text-base font-bold text-fg">Hero</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <TextInput
              label="Badge"
              value={content.heroBadge}
              onChange={(value) => update("heroBadge", value)}
            />
            <TextInput
              label="Announcement bar (leave empty to hide)"
              value={content.announcement ?? ""}
              onChange={(value) => update("announcement", value)}
            />
            <TextInput
              label="Headline — first line"
              value={content.heroHeading}
              onChange={(value) => update("heroHeading", value)}
            />
            <TextInput
              label="Headline — gold accent line"
              value={content.heroHeadingAccent}
              onChange={(value) => update("heroHeadingAccent", value)}
            />
            <div className="sm:col-span-2">
              <TextInput
                label="Hero description"
                value={content.heroDescription}
                onChange={(value) => update("heroDescription", value)}
                multiline
              />
            </div>
            <TextInput
              label="Primary CTA"
              value={content.primaryCta}
              onChange={(value) => update("primaryCta", value)}
            />
            <TextInput
              label="Secondary CTA"
              value={content.secondaryCta}
              onChange={(value) => update("secondaryCta", value)}
            />
          </div>
        </section>

        <section className={adminCard}>
          <h2 className="font-display text-base font-bold text-fg">
            Founding section & final CTA
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <TextInput
              label="Founding heading"
              value={content.foundingHeading}
              onChange={(value) => update("foundingHeading", value)}
            />
            <TextInput
              label="Final CTA heading"
              value={content.finalCtaHeading}
              onChange={(value) => update("finalCtaHeading", value)}
            />
            <TextInput
              label="Founding description"
              value={content.foundingDescription}
              onChange={(value) => update("foundingDescription", value)}
              multiline
            />
            <TextInput
              label="Final CTA description"
              value={content.finalCtaDescription}
              onChange={(value) => update("finalCtaDescription", value)}
              multiline
            />
            <TextInput
              label="Final CTA button"
              value={content.finalCtaButton}
              onChange={(value) => update("finalCtaButton", value)}
            />
          </div>
        </section>

        <section className={adminCard}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-fg">Feature cards</h2>
              <p className="mt-1 text-[9px] text-muted">
                Eight cards are shown on the homepage. Titles, descriptions and bullet points are editable.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                update("features", [
                  ...content.features,
                  {
                    key: `feature-${Date.now()}`,
                    icon: "sparkles",
                    title: "New feature",
                    description: "Describe this planned feature.",
                    points: [],
                  },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[9px] text-muted hover:text-gold"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              Add card
            </button>
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            {content.features.map((feature, index) => (
              <div key={`${feature.key}-${index}`} className="rounded-xl border border-line bg-[#101012] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[8px] uppercase tracking-[0.12em] text-muted">
                    Card {index + 1} · {feature.icon}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      update(
                        "features",
                        content.features.filter((_, featureIndex) => featureIndex !== index),
                      )
                    }
                    className="text-muted hover:text-warn"
                    aria-label={`Remove feature ${index + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  <TextInput
                    label="Title"
                    value={feature.title}
                    onChange={(value) => updateFeature(index, { title: value })}
                  />
                  <TextInput
                    label="Description"
                    value={feature.description}
                    onChange={(value) =>
                      updateFeature(index, { description: value })
                    }
                    multiline
                    rows={2}
                  />
                  <TextInput
                    label="Bullet points (comma separated)"
                    value={feature.points.join(", ")}
                    onChange={(value) =>
                      updateFeature(index, {
                        points: value
                          .split(",")
                          .map((point) => point.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={adminCard}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-fg">
              Frequently asked questions
            </h2>
            <button
              type="button"
              onClick={() =>
                update("faqs", [
                  ...content.faqs,
                  { question: "New question", answer: "Answer goes here." },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[9px] text-muted hover:text-gold"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              Add FAQ
            </button>
          </div>

          <div className="mt-3 space-y-3">
            {content.faqs.map((faq, index) => (
              <div key={index} className="rounded-xl border border-line bg-[#101012] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[8px] uppercase tracking-[0.12em] text-muted">
                    Question {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      update(
                        "faqs",
                        content.faqs.filter((_, faqIndex) => faqIndex !== index),
                      )
                    }
                    className="text-muted hover:text-warn"
                    aria-label={`Remove FAQ ${index + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2 grid gap-2 lg:grid-cols-[0.9fr_1.4fr]">
                  <TextInput
                    label="Question"
                    value={faq.question}
                    onChange={(value) => updateFaq(index, { question: value })}
                  />
                  <TextInput
                    label="Answer"
                    value={faq.answer}
                    onChange={(value) => updateFaq(index, { answer: value })}
                    multiline
                    rows={3}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={adminCard}>
          <h2 className="font-display text-base font-bold text-fg">Footer</h2>
          <div className="mt-3 grid gap-3">
            <TextInput
              label="Footer about text"
              value={content.footerAbout}
              onChange={(value) => update("footerAbout", value)}
              multiline
            />
          </div>

          <div className="mt-4">
            <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
              Footer links
            </p>
            <div className="mt-2 space-y-2">
              {content.footerLinks.map((link, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    value={link.label}
                    onChange={(event) =>
                      updateFooterLink(index, { label: event.target.value })
                    }
                    placeholder="Label"
                    aria-label={`Footer link ${index + 1} label`}
                    className={adminInput}
                  />
                  <input
                    value={link.href}
                    onChange={(event) =>
                      updateFooterLink(index, { href: event.target.value })
                    }
                    placeholder="/#features"
                    aria-label={`Footer link ${index + 1} URL`}
                    className={adminInput}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      update(
                        "footerLinks",
                        content.footerLinks.filter(
                          (_, linkIndex) => linkIndex !== index,
                        ),
                      )
                    }
                    className="shrink-0 rounded-lg border border-line px-2.5 text-muted hover:text-warn"
                    aria-label={`Remove footer link ${index + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                update("footerLinks", [
                  ...content.footerLinks,
                  { label: "New link", href: "/" },
                ])
              }
              className="mt-2 inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[9px] text-muted hover:text-gold"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              Add link
            </button>
          </div>
        </section>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-full bg-gold px-6 py-3 text-[9px] font-bold uppercase tracking-[0.1em] text-ink hover:bg-gold-soft disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Save content
        </button>
      </div>
    </div>
  );
}
