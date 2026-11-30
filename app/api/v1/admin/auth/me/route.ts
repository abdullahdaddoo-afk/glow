import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guard";

export const GET = apiRoute(async (request: NextRequest) => {
  const admin = await requireAdmin(request);
  return ok({ admin });
});
