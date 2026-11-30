import { NextResponse, type NextRequest } from "next/server";
import { apiRoute } from "@/lib/api/response";
import { readQuery } from "@/lib/api/request";
import { requireAdmin } from "@/lib/auth/guard";
import { connectDB } from "@/lib/db/connect";
import { WaitlistUser } from "@/lib/models/WaitlistUser";
import {
  buildWaitlistFilter,
} from "@/lib/admin/waitlist";
import { safeCsvFilename, toCsv } from "@/lib/api/csv";
import { waitlistQuerySchema } from "@/lib/validation/admin";

const HEADERS = [
  { key: "registrationNumber", label: "Registration number" },
  { key: "firstName", label: "First name" },
  { key: "email", label: "Email" },
  { key: "country", label: "Country" },
  { key: "gender", label: "Gender" },
  { key: "discoverySource", label: "Referral source" },
  { key: "utmSource", label: "UTM source" },
  { key: "utmMedium", label: "UTM medium" },
  { key: "utmCampaign", label: "UTM campaign" },
  { key: "createdAt", label: "Registration date" },
  { key: "rewardPosition", label: "Reward position" },
  { key: "rewardType", label: "Reward type" },
  { key: "rewardValue", label: "Reward value" },
  { key: "claimCode", label: "Claim code" },
  { key: "rewardRedeemed", label: "Reward redeemed" },
  { key: "contactStatus", label: "Contact status" },
  { key: "isBlocked", label: "Blocked" },
  { key: "emailVerified", label: "Email verified" },
  { key: "referralCode", label: "Referral code" },
  { key: "campaignName", label: "Campaign" },
];

export const GET = apiRoute(async (request: NextRequest) => {
  await requireAdmin(request);

  const query = readQuery(request, waitlistQuerySchema);
  await connectDB();

  const users = await WaitlistUser.find(buildWaitlistFilter(query))
    .sort({ createdAt: -1 })
    .limit(10_000)
    .select(
      "registrationNumber firstName email country gender discoverySource utm createdAt rewardPosition rewardType rewardValue claimCode rewardRedeemed contactStatus isBlocked emailVerified referralCode campaignName",
    )
    .lean();

  const rows = users.map((user) => ({
    registrationNumber: user.registrationNumber,
    firstName: user.firstName ?? "",
    email: user.email,
    country: user.country ?? "",
    gender: user.gender ?? "",
    discoverySource: user.discoverySource ?? "",
    utmSource: user.utm?.source ?? "",
    utmMedium: user.utm?.medium ?? "",
    utmCampaign: user.utm?.campaign ?? "",
    createdAt: new Date(user.createdAt).toISOString(),
    rewardPosition: user.rewardPosition ?? "",
    rewardType: user.rewardType ?? "",
    rewardValue: user.rewardValue ?? "",
    claimCode: user.claimCode ?? "",
    rewardRedeemed: user.rewardRedeemed ? "yes" : "no",
    contactStatus: user.contactStatus,
    isBlocked: user.isBlocked ? "yes" : "no",
    emailVerified: user.emailVerified ? "yes" : "no",
    referralCode: user.referralCode,
    campaignName: user.campaignName ?? "",
  }));

  const csv = `\uFEFF${toCsv(HEADERS, rows)}`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeCsvFilename("glowratio-waitlist")}"`,
      "Cache-Control": "no-store",
    },
  });
});
