import { Campaign } from "@/lib/models/Campaign";
import type { RewardType } from "@/lib/types";
import { registerWaitlist } from "@/lib/waitlist/register";
import type { RegisterInput } from "@/lib/validation/waitlist";

let emailCounter = 0;

export function testEmail(prefix = "person"): string {
  emailCounter += 1;
  return `${prefix}.${emailCounter}.${Date.now()}@example.com`;
}

export async function createTestCampaign(options: {
  maximumRewards?: number;
  allocatedCount?: number;
  isActive?: boolean;
  startDate?: Date;
  endDate?: Date | null;
  allowGeneralWaitlist?: boolean;
  tiers?: Array<{
    startPosition: number;
    endPosition: number;
    rewardType: RewardType;
    discountPercentage?: number | null;
    freeAccessDuration?: string | null;
    rewardDescription?: string | null;
  }>;
  slug?: string;
} = {}) {
  const maximumRewards = options.maximumRewards ?? 10;
  return Campaign.create({
    name: "Test Founding Campaign",
    slug: options.slug ?? "test-founding",
    description: "Test campaign",
    isActive: options.isActive ?? true,
    maximumRewards,
    startDate: options.startDate ?? new Date(Date.now() - 60 * 60 * 1000),
    endDate:
      options.endDate === undefined
        ? new Date(Date.now() + 24 * 60 * 60 * 1000)
        : options.endDate,
    allocatedCount: options.allocatedCount ?? 0,
    allowGeneralWaitlist: options.allowGeneralWaitlist ?? true,
    terms: "Test reward terms.",
    rewardTiers:
      options.tiers ??
      [
        {
          startPosition: 1,
          endPosition: maximumRewards,
          rewardType: "FREE_PREMIUM" as const,
          discountPercentage: null,
          freeAccessDuration: "3 months",
          rewardDescription: "3 months free premium.",
        },
      ],
  });
}

export function registrationInput(
  overrides: Partial<RegisterInput> = {},
): RegisterInput {
  return {
    email: testEmail(),
    firstName: "Alex",
    country: "United Kingdom",
    gender: "Prefer not to say",
    discoverySource: "TikTok",
    marketingConsent: true,
    referralCode: undefined,
    website: undefined,
    utmSource: "tiktok",
    utmMedium: "social",
    utmCampaign: "launch",
    utmContent: undefined,
    utmTerm: undefined,
    landingPage: "http://localhost:3000/?utm_source=tiktok",
    ...overrides,
  };
}

export function registerTestUser(overrides: Partial<RegisterInput> = {}) {
  const input = registrationInput(overrides);
  return registerWaitlist(input, { ip: "127.0.0.1" });
}
