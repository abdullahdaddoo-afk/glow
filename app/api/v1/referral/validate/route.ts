import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import {
  assertTrustedOrigin,
  getClientIp,
  readJsonBody,
} from "@/lib/api/request";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { referralValidateSchema } from "@/lib/validation/waitlist";
import { isReferralCodeValid } from "@/lib/referral/service";

export const POST = apiRoute(async (request: NextRequest) => {
  assertTrustedOrigin(request);
  enforceRateLimit(`referral-validate:${getClientIp(request)}`, 30, 60_000);

  const input = await readJsonBody(request, referralValidateSchema);
  const valid = await isReferralCodeValid(input.code);

  return ok({ valid, code: input.code });
});
