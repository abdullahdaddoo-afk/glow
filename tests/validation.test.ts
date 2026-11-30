import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/response";
import { assertCampaignConfig } from "@/lib/campaign/service";
import { deriveCampaignStatus, getRewardLabel } from "@/lib/campaign/reward";
import { registerSchema } from "@/lib/validation/waitlist";
import { campaignCreateSchema } from "@/lib/validation/admin";
import { registrationInput } from "./helpers";

function campaignConfig(overrides: Record<string, unknown> = {}) {
  return {
    maximumRewards: 500,
    allocatedCount: 0,
    startDate: new Date("2026-01-01T00:00:00.000Z"),
    endDate: new Date("2026-06-01T00:00:00.000Z"),
    rewardTiers: [
      {
        startPosition: 1,
        endPosition: 500,
        rewardType: "FREE_PREMIUM" as const,
        freeAccessDuration: "3 months",
        discountPercentage: null,
        rewardDescription: "3 months free.",
      },
    ],
    ...overrides,
  };
}

function expectCampaignError(fn: () => void) {
  try {
    fn();
    throw new Error("Expected CAMPAIGN_INVALID");
  } catch (error) {
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe("CAMPAIGN_INVALID");
  }
}

describe("campaign and form validation", () => {
  it("accepts a valid tier configuration", () => {
    expect(() => assertCampaignConfig(campaignConfig())).not.toThrow();
  });

  it("accepts an open-ended campaign with a null end date", () => {
    const parsed = campaignCreateSchema.parse({
      name: "Open Ended",
      maximumRewards: 500,
      startDate: "2026-01-01T00:00:00.000Z",
      endDate: null,
      rewardTiers: [
        {
          startPosition: 1,
          endPosition: 500,
          rewardType: "FREE_PREMIUM",
          freeAccessDuration: "3 months",
        },
      ],
    });

    expect(parsed.endDate).toBeNull();
  });

  it("rejects overlapping tiers and ranges beyond the maximum", () => {
    expectCampaignError(() =>
      assertCampaignConfig(
        campaignConfig({
          maximumRewards: 100,
          rewardTiers: [
            {
              startPosition: 1,
              endPosition: 60,
              rewardType: "FREE_PREMIUM",
              freeAccessDuration: "3 months",
            },
            {
              startPosition: 50,
              endPosition: 120,
              rewardType: "DISCOUNT",
              discountPercentage: 50,
            },
          ],
        }),
      ),
    );
  });

  it("requires explicit reward values", () => {
    expectCampaignError(() =>
      assertCampaignConfig(
        campaignConfig({
          rewardTiers: [
            {
              startPosition: 1,
              endPosition: 500,
              rewardType: "DISCOUNT",
              discountPercentage: null,
            },
          ],
        }),
      ),
    );

    // Free premium without a duration means 100% free access, no time limit.
    expect(() =>
      assertCampaignConfig(
        campaignConfig({
          rewardTiers: [
            {
              startPosition: 1,
              endPosition: 500,
              rewardType: "FREE_PREMIUM",
              freeAccessDuration: null,
            },
          ],
        }),
      ),
    ).not.toThrow();

    expectCampaignError(() =>
      assertCampaignConfig(
        campaignConfig({
          rewardTiers: [
            {
              startPosition: 1,
              endPosition: 500,
              rewardType: "CUSTOM",
              rewardDescription: null,
            },
          ],
        }),
      ),
    );
  });

  it("rejects a maximum below already allocated positions", () => {
    expectCampaignError(() =>
      assertCampaignConfig(campaignConfig({ maximumRewards: 100, allocatedCount: 200 })),
    );
  });

  it("derives campaign status without presenting inactive or expired offers as live", () => {
    const base = {
      name: "Test",
      slug: "test",
      description: "",
      terms: "",
      allowGeneralWaitlist: true,
      maximumRewards: 500,
      rewardTiers: [],
      startDate: new Date("2026-01-01T00:00:00.000Z"),
      endDate: new Date("2026-06-01T00:00:00.000Z"),
      allocatedCount: 0,
      isActive: true,
    };

    const now = new Date("2026-03-01T00:00:00.000Z");
    expect(deriveCampaignStatus(base, now)).toBe("LIVE");
    expect(deriveCampaignStatus({ ...base, isActive: false }, now)).toBe("INACTIVE");
    expect(deriveCampaignStatus({ ...base, endDate: new Date("2026-02-01") }, now)).toBe(
      "EXPIRED",
    );
    expect(deriveCampaignStatus({ ...base, startDate: new Date("2026-04-01") }, now)).toBe(
      "SCHEDULED",
    );
    expect(deriveCampaignStatus({ ...base, allocatedCount: 500 }, now)).toBe("SOLD_OUT");
  });

  it("formats reward labels explicitly", () => {
    expect(
      getRewardLabel({
        startPosition: 1,
        endPosition: 10,
        rewardType: "FREE_PREMIUM",
        freeAccessDuration: "3 months",
      }),
    ).toContain("3 months");
    expect(
      getRewardLabel({
        startPosition: 1,
        endPosition: 10,
        rewardType: "FREE_PREMIUM",
        freeAccessDuration: null,
      }),
    ).toBe("100% Free Premium access");
    expect(
      getRewardLabel({
        startPosition: 1,
        endPosition: 10,
        rewardType: "DISCOUNT",
        discountPercentage: 50,
      }),
    ).toContain("50%");
    expect(
      getRewardLabel({
        startPosition: 1,
        endPosition: 10,
        rewardType: "FRE_PREMIUM" as never,
        freeAccessDuration: "lifetime",
      }),
    ).toContain("Lifetime");
  });

  it("normalizes emails to lowercase and trims optional fields", () => {
    const parsed = registerSchema.parse({
      ...registrationInput(),
      email: "  Person@Example.COM ",
      firstName: "  Alex  ",
      country: "",
    });

    expect(parsed.email).toBe("person@example.com");
    expect(parsed.firstName).toBe("Alex");
    expect(parsed.country).toBeUndefined();
  });
});
