import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import { getCampaignSnapshot } from "@/lib/campaign/service";
import { getSiteSettings } from "@/lib/settings/service";

export const GET = apiRoute(async (_request: NextRequest) => {
  const snapshot = await getCampaignSnapshot();
  const settings = await getSiteSettings();

  return ok(
    {
      campaign: snapshot.campaign,
      waitlistEnabled: snapshot.waitlistEnabled,
      referralRewardsEnabled: snapshot.referralRewardsEnabled,
      stats: snapshot.stats,
      displaySettings: settings.campaignDisplaySettings,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
});
