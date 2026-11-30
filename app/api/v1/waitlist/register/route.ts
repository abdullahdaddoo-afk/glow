import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import { assertTrustedOrigin, getClientIp, readJsonBody } from "@/lib/api/request";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { setWaitlistSessionCookie } from "@/lib/api/cookies";
import { createWaitlistToken } from "@/lib/auth/session";
import { registerSchema } from "@/lib/validation/waitlist";
import { registerWaitlist } from "@/lib/waitlist/register";

export const POST = apiRoute(async (request: NextRequest) => {
  assertTrustedOrigin(request);

  const ip = getClientIp(request);
  enforceRateLimit(`register:${ip}`, 8, 60_000);

  const body = await readJsonBody(request, registerSchema);
  const result = await registerWaitlist(body, { ip });

  const response = ok(result.registration, { status: 201 });
  const token = await createWaitlistToken(result.userId);
  setWaitlistSessionCookie(response, token);
  return response;
});
