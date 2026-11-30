import type { NextRequest } from "next/server";
import { apiRoute, ok, ApiError } from "@/lib/api/response";
import { WAITLIST_COOKIE, verifyWaitlistToken } from "@/lib/auth/session";
import { getWaitlistRegistration } from "@/lib/waitlist/status";

export const GET = apiRoute(async (request: NextRequest) => {
  const token = request.cookies.get(WAITLIST_COOKIE)?.value;
  const payload = await verifyWaitlistToken(token);

  if (!payload?.sub) {
    throw new ApiError(
      401,
      "NO_SESSION",
      "No registration session found. Verify your email to retrieve it.",
    );
  }

  const registration = await getWaitlistRegistration(payload.sub);
  return ok(
    { registration },
    { headers: { "Cache-Control": "no-store" } },
  );
});
