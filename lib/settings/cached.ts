import { cacheLife, cacheTag } from "next/cache";
import { getSiteSettingsSafe, type SiteSettingsView } from "@/lib/settings/service";

/**
 * Editable website content is cached briefly and tagged so an admin save can
 * invalidate it immediately. The safe fallback keeps the homepage available if
 * MongoDB is temporarily down.
 */
export async function getCachedSiteSettings(): Promise<SiteSettingsView> {
  "use cache";
  cacheLife("minutes");
  cacheTag("site-content");
  return getSiteSettingsSafe();
}
