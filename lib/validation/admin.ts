import { z } from "zod";
import { GENDERS, REWARD_TYPES } from "@/lib/types";

const optionalString = (max: number) =>
  z.string().trim().max(max).optional().transform((v) => (v ? v : undefined));

export const adminLoginSchema = z.object({
  email: z.string().trim().max(320).email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(200),
});

export const waitlistQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(25),
  q: optionalString(200),
  reward: z.enum(["all", "rewarded", "general"]).optional().default("all"),
  status: z.enum(["all", "NEW", "CONTACTED", "INVITED"]).optional().default("all"),
  blocked: z.enum(["all", "yes", "no"]).optional().default("no"),
  country: optionalString(80),
  source: optionalString(60),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

export type WaitlistQuery = z.output<typeof waitlistQuerySchema>;

export const waitlistActionSchema = z.object({
  action: z.enum([
    "mark_contacted",
    "mark_invited",
    "redeem_reward",
    "block",
    "unblock",
  ]),
});

export const waitlistDeleteSchema = z.object({
  confirmEmail: z.string().trim().email("Type the registration email to confirm."),
});

const tierSchema = z.object({
  startPosition: z.coerce.number().int().min(1),
  endPosition: z.coerce.number().int().min(1),
  rewardType: z.enum(REWARD_TYPES),
  discountPercentage: z
    .union([z.coerce.number().int().min(0).max(100), z.null()])
    .optional()
    .transform((v) => (v === undefined ? null : v)),
  freeAccessDuration: optionalString(60).transform((v) => v ?? null),
  rewardDescription: optionalString(500).transform((v) => v ?? null),
});

export const campaignCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v ? v.toLowerCase() : undefined)),
  description: optionalString(2000).transform((v) => v ?? ""),
  isActive: z.boolean().optional().default(false),
  maximumRewards: z.coerce.number().int().min(1).max(1_000_000),
  startDate: z.coerce.date(),
  // Null must be matched before coercion: z.coerce.date() turns null into
  // 1970-01-01, which would make an open-ended campaign fail validation.
  endDate: z.union([z.null(), z.coerce.date()]).optional().transform((v) => v ?? null),
  allowGeneralWaitlist: z.boolean().optional().default(true),
  terms: optionalString(4000).transform((v) => v ?? ""),
  rewardTiers: z.array(tierSchema).min(1).max(10),
});

export type CampaignCreateInput = z.output<typeof campaignCreateSchema>;

export const campaignUpdateSchema = campaignCreateSchema
  .partial()
  .extend({
    startDate: z.coerce.date().optional(),
    endDate: z.union([z.null(), z.coerce.date()]).optional(),
  });

export type CampaignUpdateInput = z.output<typeof campaignUpdateSchema>;

export const socialLinksSchema = z.object({
  tiktok: z.string().trim().max(500).optional(),
  instagram: z.string().trim().max(500).optional(),
  youtube: z.string().trim().max(500).optional(),
  x: z.string().trim().max(500).optional(),
  facebook: z.string().trim().max(500).optional(),
  whatsapp: z.string().trim().max(500).optional(),
});

const featureSchema = z.object({
  key: z.string().trim().min(1).max(80),
  icon: z.string().trim().max(40).optional().default("sparkles"),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(600),
  points: z.array(z.string().trim().max(100)).max(8).optional().default([]),
});

const faqSchema = z.object({
  question: z.string().trim().min(1).max(300),
  answer: z.string().trim().min(1).max(3000),
});

const footerLinkSchema = z.object({
  label: z.string().trim().min(1).max(80),
  href: z.string().trim().min(1).max(500),
});

export const siteContentSchema = z.object({
  heroBadge: z.string().trim().max(120),
  heroHeading: z.string().trim().min(1).max(160),
  heroHeadingAccent: z.string().trim().max(160),
  heroDescription: z.string().trim().min(1).max(600),
  primaryCta: z.string().trim().min(1).max(80),
  secondaryCta: z.string().trim().min(1).max(80),
  foundingHeading: z.string().trim().min(1).max(160),
  foundingDescription: z.string().trim().min(1).max(600),
  finalCtaHeading: z.string().trim().min(1).max(160),
  finalCtaDescription: z.string().trim().min(1).max(600),
  finalCtaButton: z.string().trim().min(1).max(80),
  announcement: z.string().trim().max(300).optional().default(""),
  features: z.array(featureSchema).max(20),
  faqs: z.array(faqSchema).max(50),
  footerAbout: z.string().trim().max(600),
  footerLinks: z.array(footerLinkSchema).max(20),
});

export const settingsPatchSchema = z.object({
  brandName: z.string().trim().min(1).max(80).optional(),
  tagline: z.string().trim().max(200).optional(),
  logoUrl: z.string().trim().max(500).optional(),
  websiteUrl: z.string().trim().max(500).optional(),
  contactEmail: z.string().trim().email().max(320).optional(),
  socialLinks: socialLinksSchema.partial().optional(),
  waitlistEnabled: z.boolean().optional(),
  referralRewardsEnabled: z.boolean().optional(),
  campaignDisplaySettings: z
    .object({
      showCounter: z.boolean().optional(),
      showFoundingSection: z.boolean().optional(),
      showFinalCta: z.boolean().optional(),
    })
    .optional(),
  seo: z
    .object({
      title: z.string().trim().min(1).max(120).optional(),
      description: z.string().trim().min(1).max(400).optional(),
      ogImage: z.string().trim().max(500).optional(),
    })
    .optional(),
  emailSettings: z
    .object({
      fromName: z.string().trim().max(120).optional(),
      fromAddress: z.string().trim().email().max(320).optional(),
      replyTo: z.string().trim().max(320).optional(),
    })
    .optional(),
  content: siteContentSchema.optional(),
});

export type SettingsPatchInput = z.output<typeof settingsPatchSchema>;

export const referralQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(25),
});

export const genderValues = GENDERS;
