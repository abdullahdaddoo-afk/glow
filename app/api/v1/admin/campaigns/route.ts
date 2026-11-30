import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import {
  assertTrustedOrigin,
  getClientIp,
  readJsonBody,
} from "@/lib/api/request";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { requireAdmin, writeAuditLog } from "@/lib/auth/guard";
import {
  createCampaign,
  getCampaignAdminSummary,
} from "@/lib/campaign/service";
import { campaignCreateSchema } from "@/lib/validation/admin";
import { revalidateTag } from "next/cache";

export const GET = apiRoute(async (request: NextRequest) => {
  await requireAdmin(request);
  const summary = await getCampaignAdminSummary();
  return ok(summary, { headers: { "Cache-Control": "no-store" } });
});

export const POST = apiRoute(async (request: NextRequest) => {
  assertTrustedOrigin(request);
  const admin = await requireAdmin(request);
  enforceRateLimit(`admin-campaigns:${getClientIp(request)}`, 30, 60_000);

  const input = await readJsonBody(request, campaignCreateSchema);
  const campaign = await createCampaign(input);

  await writeAuditLog(admin.id, "CAMPAIGN_CREATE", "Campaign", String(campaign._id), {
    name: campaign.name,
  });
  revalidateTag("site-content", "max");

  return ok({ campaign }, { status: 201 });
});
