import { Schema, model, models, type Model } from "mongoose";
import type {
  CampaignDisplaySettings,
  EmailSettings,
  SiteContent,
  SiteSeoSettings,
  SocialLinks,
} from "@/lib/types";
import {
  DEFAULT_CAMPAIGN_DISPLAY,
  DEFAULT_EMAIL_SETTINGS,
  DEFAULT_SEO,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SOCIAL_LINKS,
} from "@/lib/settings/defaults";

export interface ISiteSettings {
  key: string;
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
  createdAt: Date;
  updatedAt: Date;
}

const FeatureSchema = new Schema(
  {
    key: { type: String, required: true },
    icon: { type: String, default: "sparkles" },
    title: { type: String, required: true, maxlength: 120 },
    description: { type: String, required: true, maxlength: 600 },
    points: { type: [String], default: [] },
  },
  { _id: false },
);

const FaqSchema = new Schema(
  {
    question: { type: String, required: true, maxlength: 300 },
    answer: { type: String, required: true, maxlength: 3000 },
  },
  { _id: false },
);

const FooterLinkSchema = new Schema(
  {
    label: { type: String, required: true, maxlength: 80 },
    href: { type: String, required: true, maxlength: 500 },
  },
  { _id: false },
);

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: "site", unique: true },
    brandName: { type: String, default: "GLOWRATIO", maxlength: 80 },
    tagline: { type: String, default: "Your Features. Your Potential.", maxlength: 200 },
    logoUrl: { type: String, default: "", maxlength: 500 },
    websiteUrl: { type: String, default: "", maxlength: 500 },
    contactEmail: { type: String, default: "hello@glow-ratio.vercel.app", maxlength: 320 },
    socialLinks: {
      type: new Schema(
        {
          tiktok: { type: String, default: "" },
          instagram: { type: String, default: "" },
          youtube: { type: String, default: "" },
          x: { type: String, default: "" },
          facebook: { type: String, default: "" },
          whatsapp: { type: String, default: "" },
        },
        { _id: false },
      ),
      default: DEFAULT_SOCIAL_LINKS,
    },
    waitlistEnabled: { type: Boolean, default: true },
    referralRewardsEnabled: { type: Boolean, default: false },
    campaignDisplaySettings: {
      type: new Schema(
        {
          showCounter: { type: Boolean, default: true },
          showFoundingSection: { type: Boolean, default: true },
          showFinalCta: { type: Boolean, default: true },
        },
        { _id: false },
      ),
      default: DEFAULT_CAMPAIGN_DISPLAY,
    },
    seo: {
      type: new Schema(
        {
          title: { type: String, default: DEFAULT_SEO.title },
          description: { type: String, default: DEFAULT_SEO.description },
          ogImage: { type: String, default: DEFAULT_SEO.ogImage },
        },
        { _id: false },
      ),
      default: DEFAULT_SEO,
    },
    emailSettings: {
      type: new Schema(
        {
          fromName: { type: String, default: DEFAULT_EMAIL_SETTINGS.fromName },
          fromAddress: { type: String, default: DEFAULT_EMAIL_SETTINGS.fromAddress },
          replyTo: { type: String, default: DEFAULT_EMAIL_SETTINGS.replyTo },
        },
        { _id: false },
      ),
      default: DEFAULT_EMAIL_SETTINGS,
    },
    content: { type: Schema.Types.Mixed, default: DEFAULT_SITE_CONTENT },
  },
  { timestamps: true, minimize: false },
);

export const SiteSettings =
  (models.SiteSettings as Model<ISiteSettings>) ||
  model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
