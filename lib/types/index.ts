export const REWARD_TYPES = ["FREE_PREMIUM", "DISCOUNT", "CUSTOM"] as const;
export type RewardType = (typeof REWARD_TYPES)[number];

export const DISCOVERY_SOURCES = [
  "TikTok",
  "Instagram",
  "YouTube",
  "Facebook",
  "Friend",
  "Other",
] as const;
export type DiscoverySource = (typeof DISCOVERY_SOURCES)[number];

export const GENDERS = [
  "Female",
  "Male",
  "Non-binary",
  "Prefer not to say",
] as const;
export type Gender = (typeof GENDERS)[number];

export const CAMPAIGN_STATUSES = [
  "LIVE",
  "SCHEDULED",
  "EXPIRED",
  "INACTIVE",
  "SOLD_OUT",
] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];

export type PublicRewardTier = {
  id: string;
  startPosition: number;
  endPosition: number;
  rewardType: RewardType;
  discountPercentage: number | null;
  freeAccessDuration: string | null;
  rewardDescription: string | null;
  label: string;
};

export type PublicCampaign = {
  id: string;
  name: string;
  slug: string;
  description: string;
  terms: string;
  isActive: boolean;
  status: CampaignStatus;
  isLive: boolean;
  maximumRewards: number;
  allocatedCount: number;
  remaining: number;
  allowGeneralWaitlist: boolean;
  startDate: string | null;
  endDate: string | null;
  tiers: PublicRewardTier[];
  nextRewardLabel: string | null;
};

export type CampaignStats = {
  totalRegistrations: number;
  rewardedRegistrations: number;
  generalRegistrations: number;
};

export type CampaignSnapshot = {
  configured: boolean;
  waitlistEnabled: boolean;
  campaign: PublicCampaign | null;
  stats: CampaignStats;
  referralRewardsEnabled: boolean;
};

export type SafeRegistration = {
  email: string;
  firstName: string | null;
  registrationNumber: number;
  rewardPosition: number | null;
  claimCode: string | null;
  rewardType: RewardType | null;
  rewardValue: string | null;
  rewardDescription: string | null;
  rewardTerms: string | null;
  discountPercentage: number | null;
  freeAccessDuration: string | null;
  registrationStatus: "WAITLIST" | "REWARDED";
  referralCode: string;
  campaignName: string | null;
  isRewarded: boolean;
  createdAt: string;
};

export type SiteFeature = {
  key: string;
  icon: string;
  title: string;
  description: string;
  points: string[];
};

export type SiteFaq = {
  question: string;
  answer: string;
};

export type SiteFooterLink = {
  label: string;
  href: string;
};

export type SiteContent = {
  heroBadge: string;
  heroHeading: string;
  heroHeadingAccent: string;
  heroDescription: string;
  primaryCta: string;
  secondaryCta: string;
  foundingHeading: string;
  foundingDescription: string;
  finalCtaHeading: string;
  finalCtaDescription: string;
  finalCtaButton: string;
  announcement: string;
  features: SiteFeature[];
  faqs: SiteFaq[];
  footerAbout: string;
  footerLinks: SiteFooterLink[];
};

export type SocialLinks = {
  tiktok: string;
  instagram: string;
  youtube: string;
  x: string;
  facebook: string;
  whatsapp: string;
};

export type SiteSeoSettings = {
  title: string;
  description: string;
  ogImage: string;
};

export type EmailSettings = {
  fromName: string;
  fromAddress: string;
  replyTo: string;
};

export type CampaignDisplaySettings = {
  showCounter: boolean;
  showFoundingSection: boolean;
  showFinalCta: boolean;
};
