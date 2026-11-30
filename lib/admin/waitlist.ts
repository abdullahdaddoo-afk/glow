import { Types } from "mongoose";
import { ApiError } from "@/lib/api/response";
import { connectDB } from "@/lib/db/connect";
import { Campaign } from "@/lib/models/Campaign";
import { WaitlistUser, type IWaitlistUser } from "@/lib/models/WaitlistUser";
import { normalizeEmail } from "@/lib/utils/email";
import type { WaitlistQuery } from "@/lib/validation/admin";

type LeanUser = IWaitlistUser & { _id: Types.ObjectId };

export type AdminWaitlistRow = {
  id: string;
  registrationNumber: number;
  firstName: string | null;
  email: string;
  country: string | null;
  gender: string | null;
  discoverySource: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  createdAt: string;
  updatedAt: string;
  rewardPosition: number | null;
  rewardType: string | null;
  rewardValue: string | null;
  rewardDescription: string | null;
  rewardTerms: string | null;
  discountPercentage: number | null;
  freeAccessDuration: string | null;
  claimCode: string | null;
  rewardRedeemed: boolean;
  registrationStatus: string;
  contactStatus: string;
  emailVerified: boolean;
  isBlocked: boolean;
  referralCode: string;
  referredBy: string | null;
  campaignId: string | null;
  campaignName: string | null;
  marketingConsent: boolean;
  landingPage: string | null;
};

export function escapeSearch(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function toAdminWaitlistRow(user: LeanUser): AdminWaitlistRow {
  return {
    id: String(user._id),
    registrationNumber: user.registrationNumber,
    firstName: user.firstName ?? null,
    email: user.email,
    country: user.country ?? null,
    gender: user.gender ?? null,
    discoverySource: user.discoverySource ?? null,
    utmSource: user.utm?.source ?? null,
    utmMedium: user.utm?.medium ?? null,
    utmCampaign: user.utm?.campaign ?? null,
    createdAt: new Date(user.createdAt).toISOString(),
    updatedAt: new Date(user.updatedAt).toISOString(),
    rewardPosition: user.rewardPosition ?? null,
    rewardType: user.rewardType ?? null,
    rewardValue: user.rewardValue ?? null,
    rewardDescription: user.rewardDescription ?? null,
    rewardTerms: user.rewardTerms ?? null,
    discountPercentage: user.discountPercentage ?? null,
    freeAccessDuration: user.freeAccessDuration ?? null,
    claimCode: user.claimCode ?? null,
    rewardRedeemed: Boolean(user.rewardRedeemed),
    registrationStatus: user.registrationStatus,
    contactStatus: user.contactStatus,
    emailVerified: Boolean(user.emailVerified),
    isBlocked: Boolean(user.isBlocked),
    referralCode: user.referralCode,
    referredBy: user.referredBy ? String(user.referredBy) : null,
    campaignId: user.campaignId ? String(user.campaignId) : null,
    campaignName: user.campaignName ?? null,
    marketingConsent: Boolean(user.marketingConsent),
    landingPage: user.landingPage ?? null,
  };
}

export function buildWaitlistFilter(query: WaitlistQuery): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  if (query.blocked === "yes") filter.isBlocked = true;
  else if (query.blocked === "no") filter.isBlocked = false;

  if (query.reward === "rewarded") filter.rewardPosition = { $ne: null };
  if (query.reward === "general") filter.rewardPosition = null;

  if (query.status !== "all") filter.contactStatus = query.status;

  if (query.country) filter.country = query.country;
  if (query.source) filter.discoverySource = query.source;

  if (query.from || query.to) {
    const range: Record<string, Date> = {};
    if (query.from) range.$gte = query.from;
    if (query.to) {
      const end = new Date(query.to);
      end.setUTCHours(23, 59, 59, 999);
      range.$lte = end;
    }
    filter.createdAt = range;
  }

  if (query.q) {
    const pattern = new RegExp(escapeSearch(query.q.trim()), "i");
    filter.$or = [
      { email: pattern },
      { firstName: pattern },
      { country: pattern },
      { referralCode: pattern },
      { claimCode: pattern },
    ];
  }

  return filter;
}

export async function listWaitlistUsers(query: WaitlistQuery) {
  await connectDB();
  const filter = buildWaitlistFilter(query);
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    WaitlistUser.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean<LeanUser[]>(),
    WaitlistUser.countDocuments(filter),
  ]);

  return {
    items: items.map(toAdminWaitlistRow),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      pages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getWaitlistUser(id: string): Promise<AdminWaitlistRow> {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError(404, "NOT_FOUND", "Registration not found.");
  }
  await connectDB();
  const user = await WaitlistUser.findById(id).lean<LeanUser>();
  if (!user) throw new ApiError(404, "NOT_FOUND", "Registration not found.");
  return toAdminWaitlistRow(user);
}

export async function applyWaitlistAction(
  id: string,
  action:
    | "mark_contacted"
    | "mark_invited"
    | "redeem_reward"
    | "block"
    | "unblock",
): Promise<{ user: AdminWaitlistRow; message: string }> {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError(404, "NOT_FOUND", "Registration not found.");
  }
  await connectDB();
  const user = await WaitlistUser.findById(id);
  if (!user) throw new ApiError(404, "NOT_FOUND", "Registration not found.");

  if (action === "mark_contacted") {
    user.contactStatus = "CONTACTED";
  } else if (action === "mark_invited") {
    user.contactStatus = "INVITED";
  } else if (action === "redeem_reward") {
    if (user.rewardPosition === null || user.rewardPosition === undefined) {
      throw new ApiError(
        400,
        "NOT_REWARDED",
        "This registration does not have a founding reward.",
      );
    }
    user.rewardRedeemed = true;
  } else if (action === "block") {
    user.isBlocked = true;
    user.registrationStatus = "BLOCKED";
  } else if (action === "unblock") {
    user.isBlocked = false;
    user.registrationStatus =
      user.rewardPosition !== null && user.rewardPosition !== undefined
        ? "REWARDED"
        : "WAITLIST";
  }

  await user.save();

  return {
    user: toAdminWaitlistRow(user.toObject() as LeanUser),
    message:
      action === "block"
        ? "Registration blocked. Its allocation is retained for audit integrity."
        : "Registration updated.",
  };
}

export async function deleteWaitlistUser(
  id: string,
  confirmEmail: string,
): Promise<{ deleted: true; message: string }> {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError(404, "NOT_FOUND", "Registration not found.");
  }
  await connectDB();

  const user = await WaitlistUser.findById(id).lean<LeanUser>();
  if (!user) throw new ApiError(404, "NOT_FOUND", "Registration not found.");

  if (normalizeEmail(confirmEmail) !== user.normalizedEmail) {
    throw new ApiError(
      400,
      "CONFIRMATION_MISMATCH",
      "The confirmation email does not match this registration.",
    );
  }

  await WaitlistUser.deleteOne({ _id: user._id });

  // Only release the counter when this was the newest allocated position.
  // Releasing an older position would make the next allocation collide with
  // an existing reward position, so consumed positions stay consumed.
  let released = false;
  if (user.campaignId && user.rewardPosition) {
    const campaign = await Campaign.findById(user.campaignId);
    if (campaign && campaign.allocatedCount === user.rewardPosition) {
      campaign.allocatedCount = Math.max(0, campaign.allocatedCount - 1);
      await campaign.save();
      released = true;
    }
  }

  return {
    deleted: true,
    message: released
      ? "Registration deleted and the most recent founding position was released."
      : "Registration deleted. Any historical founding position remains recorded as consumed to protect allocation integrity.",
  };
}

export async function getFilterOptions(): Promise<{
  countries: string[];
  sources: string[];
}> {
  await connectDB();
  const [countries, sources] = await Promise.all([
    WaitlistUser.distinct("country", { country: { $nin: [null, ""] } }),
    WaitlistUser.distinct("discoverySource", {
      discoverySource: { $nin: [null, ""] },
    }),
  ]);
  return {
    countries: countries.filter(Boolean).map(String).sort(),
    sources: sources.filter(Boolean).map(String).sort(),
  };
}
