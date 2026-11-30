import type { IWaitlistUser } from "@/lib/models/WaitlistUser";
import type { SafeRegistration } from "@/lib/types";

export function toSafeRegistration(
  user: Pick<
    IWaitlistUser,
    | "email"
    | "firstName"
    | "registrationNumber"
    | "rewardPosition"
    | "claimCode"
    | "rewardType"
    | "rewardValue"
    | "rewardDescription"
    | "rewardTerms"
    | "discountPercentage"
    | "freeAccessDuration"
    | "referralCode"
    | "campaignName"
    | "createdAt"
    | "isBlocked"
  >,
): SafeRegistration {
  const isRewarded = user.rewardPosition !== null && user.rewardPosition !== undefined;

  return {
    email: user.email,
    firstName: user.firstName ?? null,
    registrationNumber: user.registrationNumber,
    rewardPosition: isRewarded ? Number(user.rewardPosition) : null,
    claimCode: isRewarded ? user.claimCode ?? null : null,
    rewardType: isRewarded ? user.rewardType ?? null : null,
    rewardValue: isRewarded ? user.rewardValue ?? null : null,
    rewardDescription: isRewarded ? user.rewardDescription ?? null : null,
    rewardTerms: isRewarded ? user.rewardTerms ?? null : null,
    discountPercentage: isRewarded ? user.discountPercentage ?? null : null,
    freeAccessDuration: isRewarded ? user.freeAccessDuration ?? null : null,
    registrationStatus: isRewarded ? "REWARDED" : "WAITLIST",
    referralCode: user.referralCode,
    campaignName: user.campaignName ?? null,
    isRewarded,
    createdAt: new Date(user.createdAt).toISOString(),
  };
}
