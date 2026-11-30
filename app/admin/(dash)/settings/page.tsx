"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2, LockKeyhole, Save, X } from "lucide-react";
import { apiFetch } from "@/lib/client/api";
import type { SiteSettingsView } from "@/lib/settings/service";
import type { SocialLinks } from "@/lib/types";
import {
  AdminPageHeader,
  ErrorBlock,
  Field,
  LoadingBlock,
  Toggle,
  adminCard,
  adminInput,
} from "@/components/admin/ui";

type Admin = { id: string; name: string; email: string; role: "ADMIN" | "SUPERADMIN" };

type FormState = {
  brandName: string;
  tagline: string;
  logoUrl: string;
  websiteUrl: string;
  contactEmail: string;
  socialLinks: SocialLinks;
  waitlistEnabled: boolean;
  referralRewardsEnabled: boolean;
  campaignDisplaySettings: {
    showCounter: boolean;
    showFoundingSection: boolean;
    showFinalCta: boolean;
  };
  seo: { title: string; description: string; ogImage: string };
  emailSettings: { fromName: string; fromAddress: string; replyTo: string };
};

function fromSettings(settings: SiteSettingsView): FormState {
  return {
    brandName: settings.brandName,
    tagline: settings.tagline,
    logoUrl: settings.logoUrl,
    websiteUrl: settings.websiteUrl,
    contactEmail: settings.contactEmail,
    socialLinks: { ...settings.socialLinks },
    waitlistEnabled: settings.waitlistEnabled,
    referralRewardsEnabled: settings.referralRewardsEnabled,
    campaignDisplaySettings: { ...settings.campaignDisplaySettings },
    seo: { ...settings.seo },
    emailSettings: { ...settings.emailSettings },
  };
}

const SOCIAL_FIELDS: Array<{ key: keyof SocialLinks; label: string; placeholder: string }> = [
  { key: "tiktok", label: "TikTok", placeholder: "@glowratio" },
  { key: "instagram", label: "Instagram", placeholder: "glowratio" },
  { key: "youtube", label: "YouTube", placeholder: "@glowratio" },
  { key: "x", label: "X", placeholder: "glowratio" },
  { key: "facebook", label: "Facebook", placeholder: "glowratio" },
  { key: "whatsapp", label: "WhatsApp", placeholder: "447700900000" },
];

export default function AdminSettingsPage() {
  const [form, setForm] = useState<FormState | null>(null);
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [settingsData, meData] = await Promise.all([
        apiFetch<{ settings: SiteSettingsView }>("/api/v1/admin/settings"),
        apiFetch<{ admin: Admin }>("/api/v1/admin/auth/me"),
      ]);
      setForm(fromSettings(settingsData.settings));
      setAdmin(meData.admin);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Could not load settings.",
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  };

  const save = async () => {
    if (!form) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch("/api/v1/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      setNotice("Settings saved.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  if (error && !form) return <ErrorBlock message={error} onRetry={() => void load()} />;
  if (!form) return <LoadingBlock label="Loading settings…" />;

  const canEdit = admin?.role === "SUPERADMIN";

  return (
    <div>
      <AdminPageHeader
        title="Settings"
        description="Brand, contact, social links, waitlist controls, SEO defaults and email sender identity."
        actions={
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving || !canEdit}
            className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-[9px] font-bold uppercase tracking-[0.1em] text-ink hover:bg-gold-soft disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {saving ? "Saving…" : "Save settings"}
          </button>
        }
      />

      {!canEdit ? (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-gold/25 bg-gold/[0.05] p-3 text-[10px] leading-5 text-gold">
          <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Settings can only be saved by a SUPERADMIN account. You can review the current values.
        </div>
      ) : null}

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
          <h2 className="font-display text-base font-bold text-fg">Brand</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Brand name">
              <input
                value={form.brandName}
                onChange={(event) => update("brandName", event.target.value)}
                className={adminInput}
              />
            </Field>
            <Field label="Tagline">
              <input
                value={form.tagline}
                onChange={(event) => update("tagline", event.target.value)}
                className={adminInput}
              />
            </Field>
            <Field
              label="Logo URL"
              hint="Optional. The header text logo is used when empty."
            >
              <input
                value={form.logoUrl}
                onChange={(event) => update("logoUrl", event.target.value)}
                placeholder="/logo.svg"
                className={adminInput}
              />
            </Field>
            <Field label="Website URL" hint="Used for canonical URLs and referral links in emails.">
              <input
                value={form.websiteUrl}
                onChange={(event) => update("websiteUrl", event.target.value)}
                placeholder="https://glowratio.com"
                className={adminInput}
              />
            </Field>
            <Field label="Contact email">
              <input
                type="email"
                value={form.contactEmail}
                onChange={(event) => update("contactEmail", event.target.value)}
                className={adminInput}
              />
            </Field>
          </div>
        </section>

        <section className={adminCard}>
          <h2 className="font-display text-base font-bold text-fg">Social links</h2>
          <p className="mt-1 text-[9px] text-muted">
            Enter a full URL, a handle with @, or a username. Empty fields are hidden in the footer.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {SOCIAL_FIELDS.map((social) => (
              <Field key={social.key} label={social.label}>
                <input
                  value={form.socialLinks[social.key]}
                  onChange={(event) =>
                    update("socialLinks", {
                      ...form.socialLinks,
                      [social.key]: event.target.value,
                    })
                  }
                  placeholder={social.placeholder}
                  className={adminInput}
                />
              </Field>
            ))}
          </div>
        </section>

        <section className={adminCard}>
          <h2 className="font-display text-base font-bold text-fg">
            Waitlist and public display
          </h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Toggle
              checked={form.waitlistEnabled}
              onChange={(value) => update("waitlistEnabled", value)}
              label="Waitlist open"
              description="Turning this off stops all new registrations."
            />
            <Toggle
              checked={form.referralRewardsEnabled}
              onChange={(value) => update("referralRewardsEnabled", value)}
              label="Reserve referral rewards"
              description="Configuration flag only; no automatic payout is performed."
            />
            <Toggle
              checked={form.campaignDisplaySettings.showCounter}
              onChange={(value) =>
                update("campaignDisplaySettings", {
                  ...form.campaignDisplaySettings,
                  showCounter: value,
                })
              }
              label="Show campaign counter"
            />
            <Toggle
              checked={form.campaignDisplaySettings.showFoundingSection}
              onChange={(value) =>
                update("campaignDisplaySettings", {
                  ...form.campaignDisplaySettings,
                  showFoundingSection: value,
                })
              }
              label="Show founding section"
            />
            <Toggle
              checked={form.campaignDisplaySettings.showFinalCta}
              onChange={(value) =>
                update("campaignDisplaySettings", {
                  ...form.campaignDisplaySettings,
                  showFinalCta: value,
                })
              }
              label="Show final CTA"
            />
          </div>
        </section>

        <section className={adminCard}>
          <h2 className="font-display text-base font-bold text-fg">SEO defaults</h2>
          <div className="mt-3 grid gap-3">
            <Field label="Default page title">
              <input
                value={form.seo.title}
                onChange={(event) =>
                  update("seo", { ...form.seo, title: event.target.value })
                }
                className={adminInput}
              />
            </Field>
            <Field label="Meta description">
              <textarea
                rows={3}
                value={form.seo.description}
                onChange={(event) =>
                  update("seo", { ...form.seo, description: event.target.value })
                }
                className={adminInput}
              />
            </Field>
            <Field
              label="Open Graph image path"
              hint="A generated /opengraph-image is used by default."
            >
              <input
                value={form.seo.ogImage}
                onChange={(event) =>
                  update("seo", { ...form.seo, ogImage: event.target.value })
                }
                className={adminInput}
              />
            </Field>
          </div>
        </section>

        <section className={adminCard}>
          <h2 className="font-display text-base font-bold text-fg">Email settings</h2>
          <p className="mt-1 text-[9px] text-muted">
            SMTP credentials are configured through environment variables, never stored in the
            database.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Field label="From name">
              <input
                value={form.emailSettings.fromName}
                onChange={(event) =>
                  update("emailSettings", {
                    ...form.emailSettings,
                    fromName: event.target.value,
                  })
                }
                className={adminInput}
              />
            </Field>
            <Field label="From address">
              <input
                type="email"
                value={form.emailSettings.fromAddress}
                onChange={(event) =>
                  update("emailSettings", {
                    ...form.emailSettings,
                    fromAddress: event.target.value,
                  })
                }
                className={adminInput}
              />
            </Field>
            <Field label="Reply-to (optional)">
              <input
                type="email"
                value={form.emailSettings.replyTo}
                onChange={(event) =>
                  update("emailSettings", {
                    ...form.emailSettings,
                    replyTo: event.target.value,
                  })
                }
                className={adminInput}
              />
            </Field>
          </div>
        </section>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving || !canEdit}
          className="inline-flex items-center gap-1.5 rounded-full bg-gold px-6 py-3 text-[9px] font-bold uppercase tracking-[0.1em] text-ink hover:bg-gold-soft disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          Save settings
        </button>
      </div>
    </div>
  );
}
