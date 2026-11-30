import { Types } from "mongoose";
import { ApiError } from "@/lib/api/response";
import { connectDB } from "@/lib/db/connect";
import { Campaign, type ICampaign, type IRewardTier } from "@/lib/models/Campaign";
import { WaitlistUser } from "@/lib/models/WaitlistUser";
import { defaultCampaignInput } from "@/lib/settings/defaults";
import { getSiteSettings } from "@/lib/settings/service";
import type { CampaignSnapshot, CampaignStats, RewardType } from "@/lib/types";
import type {
  CampaignCreateInput,
  CampaignUpdateInput,
} from "@/lib/validation/admin";
import {
  deriveCampaignStatus,
  findRewardTier,
  getRewardLabel,
  toPublicCampaign,
  type CampaignLike,
  type RewardTierLike,
} from "@/lib/campaign/reward";

const globalWithCampaign = globalThis as typeof globalThis & {
  __glowratioDefaultCampaign?: Promise<void>;
};

export async function ensureDefaultCampaign(): Promise<void> {
  if (!globalWithCampaign.__glowratioDefaultCampaign) {
    globalWithCampaign.__glowratioDefaultCampaign = (async () => {
      await connectDB();
      const count = await Campaign.estimatedDocumentCount();
      if (count > 0) return;
      try {
        const input = defaultCampaignInput();
        await Campaign.create({ ...input, slug: input.slug });
      } catch (error) {
        const duplicate = (error as { code?: number }).code === 11000;
        if (!duplicate) throw error;
      }
    })().catch((error) => {
      globalWithCampaign.__glowratioDefaultCampaign = undefined;
      throw error;
    });
  }
  return globalWithCampaign.__glowratioDefaultCampaign;
}

export async function getActiveCampaign(): Promise<CampaignLike | null> {
  await connectDB();
  await ensureDefaultCampaign();
  const campaign = await Campaign.findOne({ isActive: true })
    .sort({ createdAt: -1 })
    .lean<CampaignLike>();
  return campaign ?? null;
}

export async function getCampaignStats(): Promise<CampaignStats> {
  await connectDB();
  const [totalRegistrations, rewardedRegistrations, generalRegistrations] =
    await Promise.all([
      WaitlistUser.countDocuments({ isBlocked: false }),
      WaitlistUser.countDocuments({
        isBlocked: false,
        rewardPosition: { $ne: null },
      }),
      WaitlistUser.countDocuments({ isBlocked: false, rewardPosition: null }),
    ]);

  return { totalRegistrations, rewardedRegistrations, generalRegistrations };
}

export async function getCampaignSnapshot(): Promise<CampaignSnapshot> {
  const [settings, campaign, stats] = await Promise.all([
    getSiteSettings(),
    getActiveCampaign(),
    getCampaignStats(),
  ]);

  return {
    configured: Boolean(campaign),
    waitlistEnabled: settings.waitlistEnabled,
    campaign: campaign ? toPublicCampaign(campaign) : null,
    stats,
    referralRewardsEnabled: settings.referralRewardsEnabled,
  };
}

export async function listCampaigns(): Promise<CampaignLike[]> {
  await connectDB();
  await ensureDefaultCampaign();
  return Campaign.find().sort({ createdAt: -1 }).lean<CampaignLike[]>();
}

export async function getCampaignById(id: string): Promise<CampaignLike | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  await connectDB();
  return Campaign.findById(id).lean<CampaignLike>();
}

function normalizeSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function toTierInput(tier: RewardTierLike): {
  startPosition: number;
  endPosition: number;
  rewardType: RewardType;
  discountPercentage: number | null;
  freeAccessDuration: string | null;
  rewardDescription: string | null;
} {
  return {
    startPosition: tier.startPosition,
    endPosition: tier.endPosition,
    rewardType: tier.rewardType,
    discountPercentage: tier.discountPercentage ?? null,
    freeAccessDuration: tier.freeAccessDuration ?? null,
    rewardDescription: tier.rewardDescription ?? null,
  };
}

/**
 * Server-side validation shared by campaign create and update. Never rely on
 * the dashboard's client-side checks for range or tier integrity.
 */
export function assertCampaignConfig(config: {
  maximumRewards: number;
  allocatedCount: number;
  startDate: Date;
  endDate: Date | null;
  rewardTiers: RewardTierLike[];
}): void {
  const problems: string[] = [];

  if (config.maximumRewards < config.allocatedCount) {
    problems.push("Maximum rewards cannot be lower than the positions already allocated.");
  }
  if (config.maximumRewards < 1) {
    problems.push("Maximum rewards must be at least 1.");
  }
  if (config.endDate && config.endDate.getTime() <= config.startDate.getTime()) {
    problems.push("End date must be after the start date.");
  }
  if (config.rewardTiers.length === 0) {
    problems.push("At least one reward tier is required.");
  }

  const sorted = [...config.rewardTiers].sort(
    (a, b) => a.startPosition - b.startPosition,
  );

  sorted.forEach((tier, index) => {
    const position = tier.startPosition === tier.endPosition
      ? `Position ${tier.startPosition}`
      : `Positions ${tier.startPosition}–${tier.endPosition}`;

    if (tier.startPosition < 1 || tier.endPosition < tier.startPosition) {
      problems.push(`${position}: the position range is invalid.`);
    }
    if (tier.endPosition > config.maximumRewards) {
      problems.push(
        `${position}: the range exceeds the maximum of ${config.maximumRewards}.`,
      );
    }
    if (index > 0 && tier.startPosition <= sorted[index - 1].endPosition) {
      problems.push(`${position}: reward tier ranges cannot overlap.`);
    }
    if (tier.rewardType === "DISCOUNT") {
      if (
        tier.discountPercentage === null ||
        tier.discountPercentage === undefined ||
        tier.discountPercentage <= 0
      ) {
        problems.push(`${position}: set a discount percentage.`);
      }
    }
    if (tier.rewardType === "CUSTOM" && !tier.rewardDescription) {
      problems.push(`${position}: describe the custom reward.`);
    }
  });

  if (problems.length > 0) {
    throw new ApiError(
      422,
      "CAMPAIGN_INVALID",
      problems[0],
      problems,
    );
  }
}

export async function createCampaign(
  input: CampaignCreateInput,
): Promise<CampaignLike> {
  await connectDB();
  const slug = normalizeSlug(input.slug || input.name);
  if (!slug) throw new ApiError(422, "CAMPAIGN_INVALID", "Enter a valid campaign slug.");

  assertCampaignConfig({
    maximumRewards: input.maximumRewards,
    allocatedCount: 0,
    startDate: input.startDate,
    endDate: input.endDate,
    rewardTiers: input.rewardTiers,
  });

  const existing = await Campaign.findOne({ slug }).select("_id").lean();
  if (existing) {
    throw new ApiError(409, "SLUG_TAKEN", "A campaign with this slug already exists.");
  }

  if (input.isActive) {
    await Campaign.updateMany({ isActive: true }, { $set: { isActive: false } });
  }

  const campaign = await Campaign.create({
    name: input.name,
    slug,
    description: input.description,
    isActive: input.isActive,
    maximumRewards: input.maximumRewards,
    startDate: input.startDate,
    endDate: input.endDate,
    rewardTiers: input.rewardTiers,
    allocatedCount: 0,
    allowGeneralWaitlist: input.allowGeneralWaitlist,
    terms: input.terms,
  });

  return campaign.toObject() as CampaignLike;
}

export async function updateCampaign(
  id: string,
  patch: CampaignUpdateInput,
): Promise<CampaignLike> {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError(404, "CAMPAIGN_NOT_FOUND", "Campaign not found.");
  }
  await connectDB();

  const current = await Campaign.findById(id);
  if (!current) throw new ApiError(404, "CAMPAIGN_NOT_FOUND", "Campaign not found.");

  const nextMaximum = patch.maximumRewards ?? current.maximumRewards;
  const nextStart = patch.startDate ?? current.startDate;
  const nextEnd = patch.endDate === undefined ? current.endDate ?? null : patch.endDate;
  const nextTiers = (patch.rewardTiers ?? current.rewardTiers).map(toTierInput);

  assertCampaignConfig({
    maximumRewards: nextMaximum,
    allocatedCount: current.allocatedCount,
    startDate: nextStart,
    endDate: nextEnd,
    rewardTiers: nextTiers,
  });

  if (patch.slug) {
    const slug = normalizeSlug(patch.slug);
    if (!slug) throw new ApiError(422, "CAMPAIGN_INVALID", "Enter a valid slug.");
    const duplicate = await Campaign.findOne({ slug, _id: { $ne: current._id } })
      .select("_id")
      .lean();
    if (duplicate) {
      throw new ApiError(409, "SLUG_TAKEN", "A campaign with this slug already exists.");
    }
    current.slug = slug;
  }

  current.name = patch.name ?? current.name;
  current.description = patch.description ?? current.description;
  current.maximumRewards = nextMaximum;
  current.startDate = nextStart;
  current.endDate = nextEnd;
  current.rewardTiers = nextTiers as IRewardTier[];
  current.allowGeneralWaitlist =
    patch.allowGeneralWaitlist ?? current.allowGeneralWaitlist;
  current.terms = patch.terms ?? current.terms;

  if (patch.isActive !== undefined) {
    if (patch.isActive) {
      await Campaign.updateMany(
        { _id: { $ne: current._id }, isActive: true },
        { $set: { isActive: false } },
      );
    }
    current.isActive = patch.isActive;
  }

  await current.save();
  return current.toObject() as CampaignLike;
}

export async function getCampaignAdminSummary(): Promise<{
  campaigns: Array<CampaignLike & { computedStatus: string; rewardSummary: string[] }>;
  active: CampaignLike | null;
}> {
  const campaigns = await listCampaigns();
  const now = new Date();
  return {
    campaigns: campaigns.map((campaign) => ({
      ...campaign,
      computedStatus: deriveCampaignStatus(campaign, now),
      rewardSummary: campaign.rewardTiers.map((tier) => {
        const start = tier.startPosition;
        const end = tier.endPosition;
        return `${start}–${end}: ${getRewardLabel(tier)}`;
      }),
    })),
    active: campaigns.find((campaign) => campaign.isActive) ?? null,
  };
}

export async function getNextRewardForCurrentPosition(): Promise<string | null> {
  const campaign = await getActiveCampaign();
  if (!campaign) return null;
  const status = deriveCampaignStatus(campaign);
  if (status !== "LIVE") return null;
  const tier = findRewardTier(campaign.rewardTiers, campaign.allocatedCount + 1);
  return tier ? getRewardLabel(tier) : null;
}

export type CampaignDoc = ICampaign;
