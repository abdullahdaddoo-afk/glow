import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/response";
import { Referral } from "@/lib/models/Referral";
import { WaitlistUser } from "@/lib/models/WaitlistUser";
import {
  getAdminReferrals,
  trackReferralVisit,
} from "@/lib/referral/service";
import { createTestCampaign, registerTestUser } from "./helpers";

async function expectApiError(promise: Promise<unknown>, code: string) {
  try {
    await promise;
    throw new Error(`Expected ApiError with code ${code}`);
  } catch (error) {
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe(code);
  }
}

describe("referral system", () => {
  it("attributes a referral registration to the referrer", async () => {
    await createTestCampaign({ maximumRewards: 10 });
    const referrer = await registerTestUser();

    const referred = await registerTestUser({
      referralCode: referrer.registration.referralCode,
    });

    const stored = await WaitlistUser.findById(referred.userId).lean();
    expect(String(stored?.referredBy)).toBe(referrer.userId);

    const referral = await Referral.findOne({
      referredUserId: referred.userId,
    }).lean();
    expect(referral?.status).toBe("REGISTERED");
    expect(referral?.referralCode).toBe(referrer.registration.referralCode);
  });

  it("blocks self-referrals", async () => {
    await createTestCampaign({ maximumRewards: 10 });
    const referrer = await registerTestUser();

    await expectApiError(
      registerTestUser({
        email: referrer.registration.email,
        referralCode: referrer.registration.referralCode,
      }),
      "SELF_REFERRAL",
    );
  });

  it("shows an unknown referral code but still registers the user", async () => {
    await createTestCampaign({ maximumRewards: 10 });

    const result = await registerTestUser({ referralCode: "GLOW-ZZZZZ" });
    const stored = await WaitlistUser.findById(result.userId).lean();
    expect(stored?.referredBy).toBeNull();
  });

  it("tracks referred visits and admin conversion stats", async () => {
    await createTestCampaign({ maximumRewards: 10 });
    const referrer = await registerTestUser();

    await trackReferralVisit({
      code: referrer.registration.referralCode,
      landingPage: "http://localhost:3000/?ref=test",
      utmSource: "tiktok",
    });
    await registerTestUser({
      referralCode: referrer.registration.referralCode,
    });

    expect(
      await Referral.countDocuments({
        referralCode: referrer.registration.referralCode,
        status: "VISIT",
      }),
    ).toBe(1);

    const data = await getAdminReferrals();
    const row = data.rows.find(
      (entry) => entry.referralCode === referrer.registration.referralCode,
    );

    expect(row?.visits).toBe(1);
    expect(row?.registrations).toBe(1);
    expect(row?.conversionRate).toBe(100);
    expect(data.totals.referrers).toBe(1);
  });
});
