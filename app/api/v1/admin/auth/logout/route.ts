import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import { assertTrustedOrigin } from "@/lib/api/request";
import { clearAdminSessionCookie } from "@/lib/api/cookies";

export const POST = apiRoute(async (request: NextRequest) => {
  assertTrustedOrigin(request);
  const response = ok({ loggedOut: true });
  clearAdminSessionCookie(response);
  return response;
});
