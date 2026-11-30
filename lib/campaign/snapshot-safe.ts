import { cache } from "react";
import { getCampaignSnapshot } from "@/lib/campaign/service";
import type { CampaignSnapshot } from "@/lib/types";

/**
 * Homepage-only wrapper: if MongoDB is briefly unavailable, render an honest
 * "status unavailable" state instead of inventing numbers.
 */
export async function getCampaignSnapshotSafe(): Promise<CampaignSnapshot | null> {
  try {
    return await getCampaignSnapshot();
  } catch (error) {
    console.warn("[campaign] Status unavailable:", (error as Error).message);
    return null;
  }
}

/** Deduplicates the live campaign read across sections in one render. */
export const getCampaignSnapshotCached = cache(getCampaignSnapshotSafe);
