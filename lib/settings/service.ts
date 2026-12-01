import type { Types } from "mongoose";
import { connectDB } from "@/lib/db/connect";
import { SiteSettings, type ISiteSettings } from "@/lib/models/SiteSettings";
import {
  DEFAULT_CAMPAIGN_DISPLAY,
  DEFAULT_EMAIL_SETTINGS,
  DEFAULT_SEO,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SOCIAL_LINKS,
} from "@/lib/settings/defaults";
import type {
  CampaignDisplaySettings,
  EmailSettings,
  SiteContent,
  SiteSeoSettings,
  SocialLinks,
} from "@/lib/types";
import { getAppUrl } from "@/lib/env";
import type { SettingsPatchInput } from "@/lib/validation/admin";

const DEFAULT_CONTACT_EMAIL = "hello@glow-ratio.vercel.app";

/** The `.local` placeholder is not a real inbox, so it is never shown on the site. */
function resolveContactEmail(value?: string | null): string {
  const trimmed = (value ?? "").trim();
  if (!trimmed || trimmed.toLowerCase().endsWith(".local")) {
    return DEFAULT_CONTACT_EMAIL;
  }
  return trimmed;
}

export type SiteSettingsView = {
  id: string;
  brandName: string;
  tagline: string;
  logoUrl: string;
  websiteUrl: string;
  contactEmail: string;
  socialLinks: SocialLinks;
  waitlistEnabled: boolean;
  referralRewardsEnabled: boolean;
  campaignDisplaySettings: CampaignDisplaySettings;
  seo: SiteSeoSettings;
  emailSettings: EmailSettings;
  content: SiteContent;
};

type SettingsDoc = ISiteSettings & { _id: Types.ObjectId };

export function defaultSettingsView(): SiteSettingsView {
  return {
    id: "default",
    brandName: "GLOWRATIO",
    tagline: "Your Features. Your Potential.",
    logoUrl: "",
    websiteUrl: getAppUrl(),
    contactEmail: resolveContactEmail(DEFAULT_EMAIL_SETTINGS.fromAddress),
    socialLinks: { ...DEFAULT_SOCIAL_LINKS },
    waitlistEnabled: true,
    referralRewardsEnabled: false,
    campaignDisplaySettings: { ...DEFAULT_CAMPAIGN_DISPLAY },
    seo: { ...DEFAULT_SEO },
    emailSettings: { ...DEFAULT_EMAIL_SETTINGS },
    content: structuredClone(DEFAULT_SITE_CONTENT),
  };
}

function normalizeContent(raw: unknown): SiteContent {
  const value = (raw ?? {}) as Partial<SiteContent>;
  return {
    ...DEFAULT_SITE_CONTENT,
    ...value,
    features: Array.isArray(value.features)
      ? value.features.map((feature) => ({
          key: String(feature.key ?? "feature"),
          icon: String(feature.icon ?? "sparkles"),
          title: String(feature.title ?? ""),
          description: String(feature.description ?? ""),
          points: Array.isArray(feature.points) ? feature.points.map(String) : [],
        }))
      : structuredClone(DEFAULT_SITE_CONTENT.features),
    faqs: Array.isArray(value.faqs)
      ? value.faqs.map((faq) => ({
          question: String(faq.question ?? ""),
          answer: String(faq.answer ?? ""),
        }))
      : structuredClone(DEFAULT_SITE_CONTENT.faqs),
    footerLinks: Array.isArray(value.footerLinks)
      ? value.footerLinks.map((link) => ({
          label: String(link.label ?? ""),
          href: String(link.href ?? "#"),
        }))
      : structuredClone(DEFAULT_SITE_CONTENT.footerLinks),
  };
}

export function toSettingsView(doc: SettingsDoc): SiteSettingsView {
  const defaults = defaultSettingsView();
  return {
    id: String(doc._id),
    brandName: doc.brandName || defaults.brandName,
    tagline: doc.tagline || defaults.tagline,
    logoUrl: doc.logoUrl || "",
    websiteUrl: doc.websiteUrl || defaults.websiteUrl,
    contactEmail: resolveContactEmail(doc.contactEmail || defaults.contactEmail),
    socialLinks: { ...defaults.socialLinks, ...(doc.socialLinks ?? {}) },
    waitlistEnabled: doc.waitlistEnabled ?? true,
    referralRewardsEnabled: doc.referralRewardsEnabled ?? false,
    campaignDisplaySettings: {
      ...defaults.campaignDisplaySettings,
      ...(doc.campaignDisplaySettings ?? {}),
    },
    seo: { ...defaults.seo, ...(doc.seo ?? {}) },
    emailSettings: { ...defaults.emailSettings, ...(doc.emailSettings ?? {}) },
    content: normalizeContent(doc.content),
  };
}

export async function ensureSiteSettings(): Promise<SettingsDoc> {
  await connectDB();
  await SiteSettings.init();

  const existing = await SiteSettings.findOne({ key: "site" }).lean<SettingsDoc>();
  if (existing) return existing;

  const defaults = defaultSettingsView();
  let created: SettingsDoc | null = null;

  try {
    created = await SiteSettings.findOneAndUpdate(
      { key: "site" },
      {
        $setOnInsert: {
          key: "site",
          brandName: defaults.brandName,
          tagline: defaults.tagline,
          logoUrl: "",
          websiteUrl: defaults.websiteUrl,
          contactEmail: defaults.contactEmail,
          socialLinks: defaults.socialLinks,
          waitlistEnabled: true,
          referralRewardsEnabled: false,
          campaignDisplaySettings: defaults.campaignDisplaySettings,
          seo: defaults.seo,
          emailSettings: defaults.emailSettings,
          content: defaults.content,
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    ).lean<SettingsDoc>();
  } catch (error) {
    // Two concurrent first requests can race the upsert. A duplicate key just
    // means the other request created the singleton; re-read it.
    if ((error as { code?: number }).code !== 11000) throw error;
    created = await SiteSettings.findOne({ key: "site" }).lean<SettingsDoc>();
  }

  if (!created) throw new Error("Failed to initialize site settings.");
  return created;
}

export async function getSiteSettings(): Promise<SiteSettingsView> {
  return toSettingsView(await ensureSiteSettings());
}

/** Homepage and metadata should still render if the database is unavailable. */
export async function getSiteSettingsSafe(): Promise<SiteSettingsView> {
  try {
    return await getSiteSettings();
  } catch (error) {
    console.warn("[settings] Falling back to defaults:", (error as Error).message);
    return defaultSettingsView();
  }
}

export async function updateSiteSettings(
  patch: SettingsPatchInput,
): Promise<SiteSettingsView> {
  const current = await ensureSiteSettings();
  const update: Record<string, unknown> = {};

  const scalars: Array<keyof SettingsPatchInput> = [
    "brandName",
    "tagline",
    "logoUrl",
    "websiteUrl",
    "contactEmail",
    "waitlistEnabled",
    "referralRewardsEnabled",
  ];
  for (const key of scalars) {
    if (patch[key] !== undefined) update[key] = patch[key];
  }

  if (patch.socialLinks) {
    update.socialLinks = { ...current.socialLinks, ...patch.socialLinks };
  }
  if (patch.campaignDisplaySettings) {
    update.campaignDisplaySettings = {
      ...current.campaignDisplaySettings,
      ...patch.campaignDisplaySettings,
    };
  }
  if (patch.seo) {
    update.seo = { ...current.seo, ...patch.seo };
  }
  if (patch.emailSettings) {
    update.emailSettings = { ...current.emailSettings, ...patch.emailSettings };
  }
  if (patch.content) {
    update.content = normalizeContent(patch.content);
  }

  const doc = await SiteSettings.findOneAndUpdate(
    { key: "site" },
    { $set: update },
    { returnDocument: "after", runValidators: true },
  ).lean<SettingsDoc>();

  if (!doc) throw new Error("Site settings could not be updated.");
  return toSettingsView(doc);
}
