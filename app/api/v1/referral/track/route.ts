import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import { assertTrustedOrigin, getClientIp, readJsonBody } from "@/lib/api/request";
import { rateLimit } from "@/lib/api/rate-limit";
import { referralTrackSchema } from "@/lib/validation/waitlist";
import { trackReferralVisit } from "@/lib/referral/service";
import { hashIp } from "@/lib/utils/codes";

export const POST = apiRoute(async (request: NextRequest) => {
  assertTrustedOrigin(request);
  const ip = getClientIp(request);

  // Silently drop excessive visit events instead of returning an error.
  const limit = rateLimit(`referral-visit:${ip}`, 20, 60_000);
  if (!limit.allowed) return ok({ tracked: false });

  const input = await readJsonBody(request, referralTrackSchema);
  const result = await trackReferralVisit({
    code: input.code,
    landingPage: input.landingPage,
    source: input.source,
    utmSource: input.utmSource,
    utmMedium: input.utmMedium,
    utmCampaign: input.utmCampaign,
    ipHash: hashIp(ip),
  });

  return ok({ tracked: result.tracked });
});
