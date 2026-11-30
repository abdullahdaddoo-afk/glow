import type {
  CampaignStatus,
  PublicCampaign,
  PublicRewardTier,
  RewardType,
} from "@/lib/types";

export type RewardTierLike = {
  _id?: unknown;
  startPosition: number;
  endPosition: number;
  rewardType: RewardType;
  discountPercentage?: number | null;
  freeAccessDuration?: string | null;
  rewardDescription?: string | null;
};

export type CampaignLike = {
  _id?: unknown;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  maximumRewards: number;
  startDate: Date | string;
  endDate?: Date | string | null;
  rewardTiers: RewardTierLike[];
  allocatedCount: number;
  allowGeneralWaitlist: boolean;
  terms: string;
};

export function getRewardLabel(tier: RewardTierLike): string {
  if (tier.rewardType === "CUSTOM") {
    return tier.rewardDescription || "Founding-member reward";
  }

  if (tier.rewardType === "DISCOUNT") {
    const percentage = tier.discountPercentage ?? 0;
    return tier.freeAccessDuration
      ? `${percentage}% off premium for ${tier.freeAccessDuration}`
      : `${percentage}% off the premium subscription`;
  }

  const duration = tier.freeAccessDuration;
  if (!duration) return "100% Free Premium access";
  return duration.toLowerCase() === "lifetime"
    ? "Lifetime free premium access"
    : `${duration} of free premium access`;
}

export function getRewardValue(tier: RewardTierLike): string {
  if (tier.rewardType === "CUSTOM") {
    return tier.rewardDescription || "Custom founding reward";
  }
  if (tier.rewardType === "DISCOUNT") {
    return `${tier.discountPercentage ?? 0}% off${tier.freeAccessDuration ? ` for ${tier.freeAccessDuration}` : ""}`;
  }
  const duration = tier.freeAccessDuration;
  if (!duration) return "100% free";
  return duration.toLowerCase() === "lifetime" ? "Lifetime free" : `${duration} free`;
}

export function findRewardTier(
  tiers: RewardTierLike[],
  position: number,
): RewardTierLike | null {
  return (
    tiers.find(
      (tier) => position >= tier.startPosition && position <= tier.endPosition,
    ) ?? null
  );
}

export function deriveCampaignStatus(
  campaign: CampaignLike,
  now: Date = new Date(),
): CampaignStatus {
  if (!campaign.isActive) return "INACTIVE";

  const start = new Date(campaign.startDate).getTime();
  const end = campaign.endDate ? new Date(campaign.endDate).getTime() : null;

  if (end !== null && end < now.getTime()) return "EXPIRED";
  if (start > now.getTime()) return "SCHEDULED";
  if (campaign.allocatedCount >= campaign.maximumRewards) return "SOLD_OUT";
  return "LIVE";
}

export function isCampaignLive(campaign: CampaignLike, now: Date = new Date()): boolean {
  return deriveCampaignStatus(campaign, now) === "LIVE";
}

export function toPublicRewardTier(tier: RewardTierLike): PublicRewardTier {
  return {
    id: String(tier._id ?? ""),
    startPosition: tier.startPosition,
    endPosition: tier.endPosition,
    rewardType: tier.rewardType,
    discountPercentage: tier.discountPercentage ?? null,
    freeAccessDuration: tier.freeAccessDuration ?? null,
    rewardDescription: tier.rewardDescription ?? null,
    label: getRewardLabel(tier),
  };
}

export function toPublicCampaign(
  campaign: CampaignLike,
  now: Date = new Date(),
): PublicCampaign {
  const status = deriveCampaignStatus(campaign, now);
  const allocatedCount = Math.max(0, campaign.allocatedCount);
  const remaining = Math.max(0, campaign.maximumRewards - allocatedCount);
  const nextTier =
    status === "LIVE" ? findRewardTier(campaign.rewardTiers, allocatedCount + 1) : null;

  return {
    id: String(campaign._id ?? ""),
    name: campaign.name,
    slug: campaign.slug,
    description: campaign.description,
    terms: campaign.terms,
    isActive: campaign.isActive,
    status,
    isLive: status === "LIVE",
    maximumRewards: campaign.maximumRewards,
    allocatedCount,
    remaining,
    allowGeneralWaitlist: campaign.allowGeneralWaitlist,
    startDate: campaign.startDate ? new Date(campaign.startDate).toISOString() : null,
    endDate: campaign.endDate ? new Date(campaign.endDate).toISOString() : null,
    tiers: campaign.rewardTiers.map(toPublicRewardTier),
    nextRewardLabel: nextTier ? getRewardLabel(nextTier) : null,
  };
}
