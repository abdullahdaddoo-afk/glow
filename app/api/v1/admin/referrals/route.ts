import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guard";
import { getAdminReferrals } from "@/lib/referral/service";

export const GET = apiRoute(async (request: NextRequest) => {
  await requireAdmin(request);
  const referrals = await getAdminReferrals();
  return ok(referrals, { headers: { "Cache-Control": "no-store" } });
});
