import { Types } from "mongoose";
import { connectDB } from "@/lib/db/connect";
import { Referral } from "@/lib/models/Referral";
import { WaitlistUser } from "@/lib/models/WaitlistUser";

export async function isReferralCodeValid(code: string): Promise<boolean> {
  await connectDB();
  const exists = await WaitlistUser.exists({
    referralCode: code.trim().toUpperCase(),
    isBlocked: false,
  });
  return Boolean(exists);
}

export async function trackReferralVisit(input: {
  code: string;
  landingPage?: string;
  source?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  ipHash?: string;
}): Promise<{ tracked: boolean }> {
  await connectDB();
  const referrer = await WaitlistUser.findOne({
    referralCode: input.code.trim().toUpperCase(),
    isBlocked: false,
  })
    .select("_id")
    .lean();

  if (!referrer) return { tracked: false };

  await Referral.create({
    referralCode: input.code.trim().toUpperCase(),
    referrerId: referrer._id,
    referredUserId: null,
    status: "VISIT",
    source: input.source ?? null,
    landingPage: input.landingPage ?? null,
    utmSource: input.utmSource ?? null,
    utmMedium: input.utmMedium ?? null,
    utmCampaign: input.utmCampaign ?? null,
    ipHash: input.ipHash ?? null,
  });

  return { tracked: true };
}

export type AdminReferralRow = {
  referrerId: string;
  name: string | null;
  email: string;
  referralCode: string;
  visits: number;
  registrations: number;
  conversionRate: number | null;
  lastActivity: string | null;
  blocked: boolean;
};

export async function getAdminReferrals(): Promise<{
  rows: AdminReferralRow[];
  totals: { visits: number; registrations: number; referrers: number };
}> {
  await connectDB();

  const [rows, totals] = await Promise.all([
    Referral.aggregate([
      {
        $group: {
          _id: "$referrerId",
          visits: {
            $sum: { $cond: [{ $eq: ["$status", "VISIT"] }, 1, 0] },
          },
          registrations: {
            $sum: { $cond: [{ $ne: ["$status", "VISIT"] }, 1, 0] },
          },
          lastActivity: { $max: "$createdAt" },
        },
      },
      { $sort: { registrations: -1, visits: -1 } },
      { $limit: 200 },
      {
        $lookup: {
          from: "waitlistusers",
          localField: "_id",
          foreignField: "_id",
          as: "referrer",
        },
      },
      { $unwind: { path: "$referrer", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          visits: 1,
          registrations: 1,
          lastActivity: 1,
          name: "$referrer.firstName",
          email: "$referrer.email",
          referralCode: "$referrer.referralCode",
          blocked: "$referrer.isBlocked",
        },
      },
    ]),
    Referral.aggregate([
      {
        $group: {
          _id: null,
          visits: {
            $sum: { $cond: [{ $eq: ["$status", "VISIT"] }, 1, 0] },
          },
          registrations: {
            $sum: { $cond: [{ $ne: ["$status", "VISIT"] }, 1, 0] },
          },
          referrers: { $addToSet: "$referrerId" },
        },
      },
      {
        $project: {
          visits: 1,
          registrations: 1,
          referrers: { $size: "$referrers" },
        },
      },
    ]),
  ]);

  return {
    rows: rows
      .filter((row) => row.email)
      .map((row) => ({
        referrerId: String(row._id),
        name: row.name || null,
        email: String(row.email),
        referralCode: String(row.referralCode),
        visits: Number(row.visits ?? 0),
        registrations: Number(row.registrations ?? 0),
        conversionRate:
          row.visits > 0
            ? Math.round((Number(row.registrations) / Number(row.visits)) * 100)
            : null,
        lastActivity: row.lastActivity ? new Date(row.lastActivity).toISOString() : null,
        blocked: Boolean(row.blocked),
      })),
    totals: {
      visits: Number(totals[0]?.visits ?? 0),
      registrations: Number(totals[0]?.registrations ?? 0),
      referrers: Number(totals[0]?.referrers ?? 0),
    },
  };
}

export async function attachReferral(input: {
  referralCode: string;
  referrerId: Types.ObjectId | string;
  referredUserId: Types.ObjectId | string;
  source?: string | null;
  session?: import("mongoose").ClientSession;
}) {
  return Referral.create(
    [
      {
        referralCode: input.referralCode.toUpperCase(),
        referrerId: input.referrerId,
        referredUserId: input.referredUserId,
        status: "REGISTERED",
        source: input.source ?? null,
      },
    ],
    { session: input.session },
  );
}
