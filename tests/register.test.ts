import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/response";
import { Campaign } from "@/lib/models/Campaign";
import { WaitlistUser } from "@/lib/models/WaitlistUser";
import { ensureWaitlistIndexes } from "@/lib/waitlist/register";
import { registerSchema } from "@/lib/validation/waitlist";
import {
  createTestCampaign,
  registrationInput,
  registerTestUser,
} from "./helpers";

async function expectApiError(promise: Promise<unknown>, code: string) {
  try {
    await promise;
    throw new Error(`Expected ApiError with code ${code}`);
  } catch (error) {
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe(code);
  }
}

describe("waitlist registration", () => {
  it("registers a user and allocates the first founding position", async () => {
    await createTestCampaign({ maximumRewards: 5 });

    const result = await registerTestUser();

    expect(result.created).toBe(true);
    expect(result.registration.registrationNumber).toBe(1);
    expect(result.registration.rewardPosition).toBe(1);
    expect(result.registration.isRewarded).toBe(true);
    expect(result.registration.rewardType).toBe("FREE_PREMIUM");
    expect(result.registration.claimCode).toMatch(/^GR-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(result.registration.referralCode).toMatch(/^GLOW-[A-Z0-9]{5}$/);

    const stored = await WaitlistUser.findById(result.userId).lean();
    expect(stored?.campaignId).toBeTruthy();
    expect(stored?.campaignName).toBe("Test Founding Campaign");
    expect(stored?.rewardTerms).toBe("Test reward terms.");

    const campaign = await Campaign.findOne({ slug: "test-founding" }).lean();
    expect(campaign?.allocatedCount).toBe(1);
  });

  it("rejects invalid emails with schema validation", () => {
    const invalid = registerSchema.safeParse({
      ...registrationInput(),
      email: "not-an-email",
    });
    expect(invalid.success).toBe(false);

    const empty = registerSchema.safeParse({
      ...registrationInput(),
      email: "",
    });
    expect(empty.success).toBe(false);
  });

  it("prevents duplicate registrations including Gmail dot/plus aliases", async () => {
    await createTestCampaign({ maximumRewards: 5 });
    await registerTestUser({ email: "Alex.Test+one@gmail.com" });

    await expectApiError(
      registerTestUser({ email: "alextest@gmail.com" }),
      "EMAIL_EXISTS",
    );

    expect(await WaitlistUser.countDocuments()).toBe(1);
    const campaign = await Campaign.findOne({ slug: "test-founding" }).lean();
    expect(campaign?.allocatedCount).toBe(1);
  });

  it("allocates the 500th position and gives the 501st no reward", async () => {
    await createTestCampaign({ maximumRewards: 500, allocatedCount: 499 });

    const fiveHundredth = await registerTestUser();
    expect(fiveHundredth.registration.rewardPosition).toBe(500);
    expect(fiveHundredth.registration.isRewarded).toBe(true);

    const fiveHundredFirst = await registerTestUser();
    expect(fiveHundredFirst.registration.rewardPosition).toBeNull();
    expect(fiveHundredFirst.registration.isRewarded).toBe(false);
    expect(fiveHundredFirst.registration.registrationStatus).toBe("WAITLIST");
    expect(fiveHundredFirst.registration.claimCode).toBeNull();

    const campaign = await Campaign.findOne({ slug: "test-founding" }).lean();
    expect(campaign?.allocatedCount).toBe(500);
    expect(await WaitlistUser.countDocuments()).toBe(2);
  });

  it("allocates different reward tiers to the correct positions", async () => {
    await createTestCampaign({
      maximumRewards: 5,
      tiers: [
        {
          startPosition: 1,
          endPosition: 2,
          rewardType: "FREE_PREMIUM",
          freeAccessDuration: "3 months",
          rewardDescription: "3 months free.",
        },
        {
          startPosition: 3,
          endPosition: 5,
          rewardType: "DISCOUNT",
          discountPercentage: 50,
          freeAccessDuration: null,
          rewardDescription: "50% off premium.",
        },
      ],
    });

    const first = await registerTestUser();
    const second = await registerTestUser();
    const third = await registerTestUser();

    expect(first.registration.rewardType).toBe("FREE_PREMIUM");
    expect(second.registration.rewardPosition).toBe(2);
    expect(third.registration.rewardPosition).toBe(3);
    expect(third.registration.rewardType).toBe("DISCOUNT");
    expect(third.registration.discountPercentage).toBe(50);
    expect(third.registration.rewardValue).toContain("50% off");
  });

  it("never allocates founding rewards for an inactive campaign", async () => {
    await createTestCampaign({ isActive: false });

    const result = await registerTestUser();
    expect(result.registration.isRewarded).toBe(false);
    expect(result.registration.rewardPosition).toBeNull();

    const campaign = await Campaign.findOne({ slug: "test-founding" }).lean();
    expect(campaign?.allocatedCount).toBe(0);
  });

  it("does not award an expired campaign but allows the general waitlist", async () => {
    await createTestCampaign({
      startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
      allowGeneralWaitlist: true,
    });

    const result = await registerTestUser();
    expect(result.registration.isRewarded).toBe(false);
  });

  it("rejects registration when an expired campaign closes the waitlist", async () => {
    await createTestCampaign({
      startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
      allowGeneralWaitlist: false,
    });

    await expectApiError(registerTestUser(), "WAITLIST_CLOSED");
    expect(await WaitlistUser.countDocuments()).toBe(0);
  });

  it("allocates unique positions under simultaneous registrations", async () => {
    await ensureWaitlistIndexes();
    await createTestCampaign({ maximumRewards: 25 });

    const results = await Promise.all(
      Array.from({ length: 30 }, () => registerTestUser()),
    );

    const rewarded = results.filter(
      (result) => result.registration.rewardPosition !== null,
    );
    const positions = rewarded.map(
      (result) => result.registration.rewardPosition as number,
    );

    expect(rewarded).toHaveLength(25);
    expect(new Set(positions).size).toBe(25);
    expect(positions.sort((a, b) => a - b)).toEqual(
      Array.from({ length: 25 }, (_, index) => index + 1),
    );

    const generals = results.filter(
      (result) => result.registration.rewardPosition === null,
    );
    expect(generals).toHaveLength(5);

    const campaign = await Campaign.findOne({ slug: "test-founding" }).lean();
    expect(campaign?.allocatedCount).toBe(25);
    expect(await WaitlistUser.countDocuments()).toBe(30);
  });

  it("accepts the full mobile form payload and stores attribution", async () => {
    await createTestCampaign({ maximumRewards: 10 });

    const result = await registerTestUser({
      firstName: "Mobile User",
      country: "Nigeria",
      gender: "Female",
      discoverySource: "Instagram",
      marketingConsent: false,
      utmSource: "instagram",
      utmMedium: "social",
      utmCampaign: "mobile-launch",
      landingPage: "http://localhost:3000/?utm_source=instagram",
    });

    const stored = await WaitlistUser.findById(result.userId).lean();
    expect(stored?.utm?.source).toBe("instagram");
    expect(stored?.utm?.medium).toBe("social");
    expect(stored?.utm?.campaign).toBe("mobile-launch");
    expect(stored?.marketingConsent).toBe(false);
    expect(stored?.country).toBe("Nigeria");
  });
});
