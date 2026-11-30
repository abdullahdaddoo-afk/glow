import { describe, expect, it } from "vitest";
import {
  consumeVerificationToken,
  requestRegistrationVerification,
} from "@/lib/waitlist/verify";
import { createTestCampaign, registerTestUser } from "./helpers";

describe("registration retrieval verification", () => {
  it("issues a development link without SMTP and consumes its token once", async () => {
    await createTestCampaign({ maximumRewards: 5 });
    await registerTestUser({ email: "verify.flow@example.com" });

    const requested = await requestRegistrationVerification("verify.flow@example.com");
    expect(requested.requested).toBe(true);
    expect(requested.delivery).toBe("development");
    expect(requested.devVerificationUrl).toContain("/verify?token=");

    const token = new URL(requested.devVerificationUrl as string).searchParams.get(
      "token",
    );
    expect(token).toBeTruthy();

    const consumed = await consumeVerificationToken(token as string);
    expect(consumed.registration.email).toBe("verify.flow@example.com");
    expect(consumed.registration.rewardPosition).toBe(1);

    await expect(consumeVerificationToken(token as string)).rejects.toMatchObject({
      code: "INVALID_TOKEN",
    });
  });

  it("does not reveal whether an unknown email is registered", async () => {
    const requested = await requestRegistrationVerification(
      "not-registered@example.com",
    );
    expect(requested).toEqual({ requested: true, delivery: "skipped" });
  });
});
