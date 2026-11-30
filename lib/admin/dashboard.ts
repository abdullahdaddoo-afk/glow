import { Types } from "mongoose";
import { connectDB } from "@/lib/db/connect";
import { WaitlistUser } from "@/lib/models/WaitlistUser";
import { Referral } from "@/lib/models/Referral";
import { getActiveCampaign } from "@/lib/campaign/service";
import { toPublicCampaign } from "@/lib/campaign/reward";
import { startOfMonth, startOfToday, startOfWeek } from "@/lib/utils/dates";
import type { PublicCampaign } from "@/lib/types";

export type GrowthPoint = { date: string; count: number };

export type DashboardData = {
  stats: {
    total: number;
    rewarded: number;
    general: number;
    blocked: number;
    today: number;
    week: number;
    month: number;
    remaining: number;
    maximumRewards: number;
    referralRegistrations: number;
  };
  campaign: PublicCampaign | null;
  growth: GrowthPoint[];
  topSources: Array<{ label: string; count: number }>;
  topCountries: Array<{ label: string; count: number }>;
  campaignPerformance: {
    allocated: number;
    maximum: number;
    remaining: number;
    conversionRate: number;
    tierBreakdown: Array<{ label: string; count: number }>;
  } | null;
  recent: Array<{
    id: string;
    email: string;
    firstName: string | null;
    country: string | null;
    createdAt: string;
    rewardPosition: number | null;
  }>;
};

export async function getDashboardData(): Promise<DashboardData> {
  await connectDB();

  const campaign = await getActiveCampaign();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setUTCHours(0, 0, 0, 0);
  thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 29);

  const [
    total,
    rewarded,
    general,
    blocked,
    today,
    week,
    month,
    referralRegistrations,
    growthRaw,
    sourceRows,
    countryRows,
    recent,
    tierRows,
  ] = await Promise.all([
    WaitlistUser.countDocuments({ isBlocked: false }),
    WaitlistUser.countDocuments({ isBlocked: false, rewardPosition: { $ne: null } }),
    WaitlistUser.countDocuments({ isBlocked: false, rewardPosition: null }),
    WaitlistUser.countDocuments({ isBlocked: true }),
    WaitlistUser.countDocuments({ isBlocked: false, createdAt: { $gte: startOfToday() } }),
    WaitlistUser.countDocuments({ isBlocked: false, createdAt: { $gte: startOfWeek() } }),
    WaitlistUser.countDocuments({ isBlocked: false, createdAt: { $gte: startOfMonth() } }),
    Referral.countDocuments({ status: { $in: ["REGISTERED", "CONVERTED"] } }),
    WaitlistUser.aggregate([
      { $match: { isBlocked: false, createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    WaitlistUser.aggregate([
      {
        $match: {
          isBlocked: false,
          discoverySource: { $nin: [null, ""] },
        },
      },
      { $group: { _id: "$discoverySource", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    WaitlistUser.aggregate([
      { $match: { isBlocked: false, country: { $nin: [null, ""] } } },
      { $group: { _id: "$country", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    WaitlistUser.find({ isBlocked: false })
      .sort({ createdAt: -1 })
      .limit(6)
      .select("email firstName country createdAt rewardPosition")
      .lean(),
    campaign
      ? WaitlistUser.aggregate([
          {
            $match: {
              isBlocked: false,
              campaignId: new Types.ObjectId(String(campaign._id)),
              rewardPosition: { $ne: null },
            },
          },
          { $group: { _id: "$rewardTierId", count: { $sum: 1 } } },
        ])
      : Promise.resolve([]),
  ]);

  const counts = new Map<string, number>(
    (growthRaw as Array<{ _id: string; count: number }>).map((row) => [
      row._id,
      row.count,
    ]),
  );

  const growth: GrowthPoint[] = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(thirtyDaysAgo);
    date.setUTCDate(date.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    return { date: key, count: counts.get(key) ?? 0 };
  });

  const publicCampaign = campaign ? toPublicCampaign(campaign) : null;
  const maximum = publicCampaign?.maximumRewards ?? 0;
  const allocated = publicCampaign?.allocatedCount ?? 0;

  const tierCounts = new Map<string, number>(
    (tierRows as Array<{ _id: unknown; count: number }>).map((row) => [
      String(row._id),
      row.count,
    ]),
  );

  return {
    stats: {
      total,
      rewarded,
      general,
      blocked,
      today,
      week,
      month,
      remaining: Math.max(0, maximum - allocated),
      maximumRewards: maximum,
      referralRegistrations,
    },
    campaign: publicCampaign,
    growth,
    topSources: (sourceRows as Array<{ _id: string; count: number }>).map((row) => ({
      label: String(row._id),
      count: row.count,
    })),
    topCountries: (countryRows as Array<{ _id: string; count: number }>).map((row) => ({
      label: String(row._id),
      count: row.count,
    })),
    campaignPerformance: publicCampaign
      ? {
          allocated,
          maximum,
          remaining: Math.max(0, maximum - allocated),
          conversionRate:
            maximum > 0 ? Math.round((allocated / maximum) * 100) : 0,
          tierBreakdown: publicCampaign.tiers.map((tier) => ({
            label: `${tier.startPosition}–${tier.endPosition} · ${tier.label}`,
            count: tierCounts.get(tier.id) ?? 0,
          })),
        }
      : null,
    recent: recent.map((user) => ({
      id: String(user._id),
      email: user.email,
      firstName: user.firstName ?? null,
      country: user.country ?? null,
      createdAt: new Date(user.createdAt).toISOString(),
      rewardPosition: user.rewardPosition ?? null,
    })),
  };
}
