import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import {
  assertTrustedOrigin,
  getClientIp,
  readJsonBody,
} from "@/lib/api/request";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { setWaitlistSessionCookie } from "@/lib/api/cookies";
import { createWaitlistToken } from "@/lib/auth/session";
import { verifySchema } from "@/lib/validation/waitlist";
import {
  consumeVerificationToken,
  requestRegistrationVerification,
} from "@/lib/waitlist/verify";
import { normalizeEmail } from "@/lib/utils/email";

export const POST = apiRoute(async (request: NextRequest) => {
  assertTrustedOrigin(request);
  const ip = getClientIp(request);
  enforceRateLimit(`verify:${ip}`, 8, 15 * 60_000);

  const input = await readJsonBody(request, verifySchema);

  if (input.token) {
    const result = await consumeVerificationToken(input.token);
    const response = ok({ registration: result.registration });
    const token = await createWaitlistToken(result.userId);
    setWaitlistSessionCookie(response, token);
    return response;
  }

  const email = normalizeEmail(input.email ?? "");
  enforceRateLimit(`verify-email:${email}`, 3, 15 * 60_000);
  const result = await requestRegistrationVerification(email);

  return ok(result);
});
