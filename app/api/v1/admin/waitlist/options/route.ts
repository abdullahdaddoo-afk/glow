import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guard";
import { getFilterOptions } from "@/lib/admin/waitlist";

export const GET = apiRoute(async (request: NextRequest) => {
  await requireAdmin(request);
  const options = await getFilterOptions();
  return ok(options, { headers: { "Cache-Control": "no-store" } });
});
