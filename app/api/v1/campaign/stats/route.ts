import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import { getCampaignSnapshot } from "@/lib/campaign/service";

export const GET = apiRoute(async (_request: NextRequest) => {
  const snapshot = await getCampaignSnapshot();

  return ok(
    {
      campaignId: snapshot.campaign?.id ?? null,
      allocatedCount: snapshot.campaign?.allocatedCount ?? 0,
      maximumRewards: snapshot.campaign?.maximumRewards ?? 0,
      remaining: snapshot.campaign?.remaining ?? 0,
      status: snapshot.campaign?.status ?? "INACTIVE",
      isLive: snapshot.campaign?.isLive ?? false,
      nextRewardLabel: snapshot.campaign?.nextRewardLabel ?? null,
      allowGeneralWaitlist: snapshot.campaign?.allowGeneralWaitlist ?? true,
      waitlistEnabled: snapshot.waitlistEnabled,
      ...snapshot.stats,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
});
