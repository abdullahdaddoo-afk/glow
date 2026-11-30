import type { NextRequest } from "next/server";
import { ApiError, apiRoute, ok } from "@/lib/api/response";
import {
  assertTrustedOrigin,
  getClientIp,
  readJsonBody,
} from "@/lib/api/request";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { requireAdmin, writeAuditLog } from "@/lib/auth/guard";
import { getCampaignById, updateCampaign } from "@/lib/campaign/service";
import { campaignUpdateSchema } from "@/lib/validation/admin";
import { revalidateTag } from "next/cache";

type Context = { params: Promise<{ id: string }> };

export const GET = apiRoute<Context>(async (request: NextRequest, context: Context) => {
  await requireAdmin(request);
  const { id } = await context.params;
  const campaign = await getCampaignById(id);
  if (!campaign) {
    throw new ApiError(404, "CAMPAIGN_NOT_FOUND", "Campaign not found.");
  }
  return ok({ campaign });
});

export const PATCH = apiRoute<Context>(
  async (request: NextRequest, context: Context) => {
    assertTrustedOrigin(request);
    const admin = await requireAdmin(request);
    enforceRateLimit(`admin-campaigns:${getClientIp(request)}`, 40, 60_000);

    const { id } = await context.params;
    const input = await readJsonBody(request, campaignUpdateSchema);
    const campaign = await updateCampaign(id, input);

    await writeAuditLog(admin.id, "CAMPAIGN_UPDATE", "Campaign", id, {
      name: campaign.name,
      isActive: campaign.isActive,
    });
    revalidateTag("site-content", "max");

    return ok({ campaign });
  },
);
