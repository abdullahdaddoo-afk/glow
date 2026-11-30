import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import {
  assertTrustedOrigin,
  getClientIp,
  readJsonBody,
} from "@/lib/api/request";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import {
  requireAdmin,
  requireSuperAdmin,
  writeAuditLog,
} from "@/lib/auth/guard";
import { getSiteSettings, updateSiteSettings } from "@/lib/settings/service";
import { settingsPatchSchema } from "@/lib/validation/admin";
import { revalidateTag } from "next/cache";

export const GET = apiRoute(async (request: NextRequest) => {
  await requireAdmin(request);
  const settings = await getSiteSettings();
  return ok({ settings });
});

export const PATCH = apiRoute(async (request: NextRequest) => {
  assertTrustedOrigin(request);
  const admin = await requireAdmin(request);
  requireSuperAdmin(admin);
  enforceRateLimit(`admin-settings:${getClientIp(request)}`, 30, 60_000);

  const input = await readJsonBody(request, settingsPatchSchema);
  const settings = await updateSiteSettings(input);

  await writeAuditLog(admin.id, "SETTINGS_UPDATE", "SiteSettings", settings.id, {
    fields: Object.keys(input),
  });

  revalidateTag("site-content", "max");

  return ok({ settings });
});
