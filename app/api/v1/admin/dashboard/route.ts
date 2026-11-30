import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guard";
import { getDashboardData } from "@/lib/admin/dashboard";

export const GET = apiRoute(async (request: NextRequest) => {
  await requireAdmin(request);
  const dashboard = await getDashboardData();
  return ok(dashboard, { headers: { "Cache-Control": "no-store" } });
});
