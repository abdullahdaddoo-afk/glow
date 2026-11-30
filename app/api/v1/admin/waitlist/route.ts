import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import { readQuery } from "@/lib/api/request";
import { requireAdmin } from "@/lib/auth/guard";
import { listWaitlistUsers } from "@/lib/admin/waitlist";
import { waitlistQuerySchema } from "@/lib/validation/admin";

export const GET = apiRoute(async (request: NextRequest) => {
  await requireAdmin(request);
  const query = readQuery(request, waitlistQuerySchema);
  const result = await listWaitlistUsers(query);
  return ok(result, { headers: { "Cache-Control": "no-store" } });
});
