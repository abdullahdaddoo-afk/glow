import mongoose, {
  Types,
  type ClientSession,
  type HydratedDocument,
} from "mongoose";
import { ApiError } from "@/lib/api/response";
import { connectDB, supportsTransactions } from "@/lib/db/connect";
import { Campaign } from "@/lib/models/Campaign";
import { Counter } from "@/lib/models/Counter";
import { Referral } from "@/lib/models/Referral";
import { WaitlistUser, type IWaitlistUser } from "@/lib/models/WaitlistUser";
import {
  deriveCampaignStatus,
  findRewardTier,
  getRewardLabel,
  getRewardValue,
  type CampaignLike,
  type RewardTierLike,
} from "@/lib/campaign/reward";
import { getSiteSettings } from "@/lib/settings/service";
import { sendRegistrationConfirmation, referralUrlForCode } from "@/lib/email/mailer";
import { generateClaimCode, generateReferralCode, hashIp } from "@/lib/utils/codes";
import { normalizeEmail } from "@/lib/utils/email";
import { toSafeRegistration } from "@/lib/waitlist/serialize";
import type { RegisterInput } from "@/lib/validation/waitlist";
import type { SafeRegistration } from "@/lib/types";

export type RegisterMeta = {
  ip?: string;
  landingPage?: string;
};

export type RegisterOutcome = {
  registration: SafeRegistration;
  userId: string;
  created: boolean;
};

type RewardContext = {
  campaignId: Types.ObjectId | string;
  campaignName: string;
  campaignTerms: string;
  position: number;
  tier: RewardTierLike;
};

type Attribution = {
  campaignId: Types.ObjectId | string | null;
  campaignName: string | null;
};

type UserDoc = HydratedDocument<IWaitlistUser>;

const globalWithIndexes = globalThis as typeof globalThis & {
  __glowratioWaitlistIndexes?: Promise<unknown>;
};

export async function ensureWaitlistIndexes(): Promise<void> {
  if (!globalWithIndexes.__glowratioWaitlistIndexes) {
    globalWithIndexes.__glowratioWaitlistIndexes = Promise.all([
      WaitlistUser.init(),
      Campaign.init(),
      Referral.init(),
    ]).catch((error) => {
      globalWithIndexes.__glowratioWaitlistIndexes = undefined;
      throw error;
    });
  }
  await globalWithIndexes.__glowratioWaitlistIndexes;
}

function isDuplicateKey(error: unknown): error is {
  code: number;
  keyPattern?: Record<string, unknown>;
} {
  return Boolean(
    error &&
      typeof error === "object" &&
      (error as { code?: number }).code === 11000,
  );
}

function duplicateField(error: unknown): string | null {
  if (!isDuplicateKey(error)) return null;
  const keys = Object.keys(error.keyPattern ?? {});
  return keys[0] ?? null;
}

function mapRegistrationError(error: unknown): Error {
  if (error instanceof ApiError) return error;

  const field = duplicateField(error);
  if (field === "normalizedEmail" || field === "email") {
    return new ApiError(
      409,
      "EMAIL_EXISTS",
      "This email is already on the waitlist. Try retrieving your registration instead.",
    );
  }
  if (field === "rewardPosition") {
    return new ApiError(
      409,
      "POSITION_CONFLICT",
      "That founding position was just claimed. Please try again.",
    );
  }
  if (field === "referralCode" || field === "claimCode") {
    return new ApiError(
      503,
      "CODE_CONFLICT",
      "We could not generate a unique code. Please try again.",
    );
  }

  if (isDuplicateKey(error)) {
    return new ApiError(409, "DUPLICATE", "This registration already exists.");
  }

  console.error("[waitlist] Registration failed:", error);
  return new ApiError(
    503,
    "REGISTRATION_FAILED",
    "We could not save your registration right now. Please try again in a moment.",
  );
}

async function nextRegistrationNumber(session?: ClientSession): Promise<number> {
  const existing = await Counter.findById("registration")
    .session(session ?? null)
    .lean();

  if (!existing) {
    const highest = await WaitlistUser.findOne()
      .sort({ registrationNumber: -1 })
      .select("registrationNumber")
      .session(session ?? null)
      .lean();
    const initial = highest?.registrationNumber ?? 0;

    await Counter.updateOne(
      { _id: "registration" },
      { $setOnInsert: { seq: initial } },
      { upsert: true, session },
    );
  }

  const updated = await Counter.findOneAndUpdate(
    { _id: "registration" },
    { $inc: { seq: 1 } },
    { returnDocument: "after", session },
  ).lean();

  if (!updated) throw new Error("Registration counter could not be incremented.");
  return updated.seq;
}

function buildBaseDocument(
  input: RegisterInput,
  meta: RegisterMeta,
  normalizedEmail: string,
  registrationNumber: number,
  referrerId: Types.ObjectId | null,
): Omit<IWaitlistUser, "referralCode"> & {
  utm: IWaitlistUser["utm"];
} {
  return {
    firstName: input.firstName ?? null,
    email: input.email,
    normalizedEmail,
    country: input.country ?? null,
    gender: input.gender ?? null,
    discoverySource: input.discoverySource ?? null,
    marketingConsent: input.marketingConsent,
    referredBy: referrerId,
    registrationNumber,
    rewardPosition: null,
    rewardTierId: null,
    claimCode: null,
    rewardType: null,
    rewardValue: null,
    discountPercentage: null,
    freeAccessDuration: null,
    rewardDescription: null,
    rewardTerms: null,
    campaignId: null,
    campaignName: null,
    registrationStatus: "WAITLIST",
    contactStatus: "NEW",
    rewardRedeemed: false,
    emailVerified: false,
    isBlocked: false,
    utm: {
      source: input.utmSource ?? null,
      medium: input.utmMedium ?? null,
      campaign: input.utmCampaign ?? null,
      content: input.utmContent ?? null,
      term: input.utmTerm ?? null,
    },
    landingPage: input.landingPage ?? meta.landingPage ?? null,
    ipHash: meta.ip ? hashIp(meta.ip) : null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

function buildPayload(options: {
  input: RegisterInput;
  meta: RegisterMeta;
  normalizedEmail: string;
  registrationNumber: number;
  referrerId: Types.ObjectId | null;
  reward: RewardContext | null;
  attribution: Attribution;
}): { payload: Record<string, unknown>; referralCode: string } {
  const referralCode = generateReferralCode();
  const base = buildBaseDocument(
    options.input,
    options.meta,
    options.normalizedEmail,
    options.registrationNumber,
    options.referrerId,
  );

  if (options.reward) {
    return {
      referralCode,
      payload: {
        ...base,
        referralCode,
        registrationStatus: "REWARDED",
        rewardPosition: options.reward.position,
        rewardTierId: options.reward.tier._id ?? null,
        claimCode: generateClaimCode(),
        rewardType: options.reward.tier.rewardType,
        rewardValue: getRewardValue(options.reward.tier),
        discountPercentage: options.reward.tier.discountPercentage ?? null,
        freeAccessDuration: options.reward.tier.freeAccessDuration ?? null,
        rewardDescription:
          options.reward.tier.rewardDescription ??
          getRewardLabel(options.reward.tier),
        rewardTerms: options.reward.campaignTerms,
        campaignId: options.reward.campaignId,
        campaignName: options.reward.campaignName,
      },
    };
  }

  return {
    referralCode,
    payload: {
      ...base,
      referralCode,
      campaignId: options.attribution.campaignId,
      campaignName: options.attribution.campaignName,
    },
  };
}

async function createUser(
  payload: Record<string, unknown>,
  session?: ClientSession,
): Promise<UserDoc> {
  const options = session ? { session } : undefined;
  const docs = await WaitlistUser.create([payload], options);
  const doc = docs[0] as unknown as UserDoc;
  if (!doc) throw new Error("Registration document was not created.");
  return doc;
}

async function recordReferral(
  referrerId: Types.ObjectId | null,
  referralCode: string,
  referredUserId: string,
  source: string | null,
  session?: ClientSession,
): Promise<void> {
  if (!referrerId) return;

  await Referral.create(
    [
      {
        referralCode: referralCode.toUpperCase(),
        referrerId,
        referredUserId,
        status: "REGISTERED",
        source,
      },
    ],
    session ? { session } : undefined,
  );
}

function rewardFromCampaign(
  campaign: CampaignLike,
  position: number,
  tier: RewardTierLike,
): RewardContext {
  return {
    campaignId: campaign._id as Types.ObjectId,
    campaignName: campaign.name,
    campaignTerms: campaign.terms,
    position,
    tier,
  };
}

function buildOutcome(options: {
  doc: UserDoc;
  attributionName: string | null;
}): RegisterOutcome {
  const registration = toSafeRegistration({
    ...options.doc.toObject(),
    campaignName: options.doc.campaignName ?? options.attributionName,
  } as IWaitlistUser);

  return {
    registration,
    userId: String(options.doc._id),
    created: true,
  };
}

async function deliverConfirmation(
  outcome: RegisterOutcome,
  settings: Awaited<ReturnType<typeof getSiteSettings>>,
): Promise<void> {
  // Sent only after the database transaction commits (never inside it).
  await sendRegistrationConfirmation({
    registration: outcome.registration,
    referralUrl: referralUrlForCode(outcome.registration.referralCode),
    from: settings.emailSettings,
  });
}

async function registerInTransaction(options: {
  input: RegisterInput;
  meta: RegisterMeta;
  normalizedEmail: string;
  referrerId: Types.ObjectId | null;
  settings: Awaited<ReturnType<typeof getSiteSettings>>;
}): Promise<RegisterOutcome> {
  const session = await mongoose.startSession();
  let outcome: RegisterOutcome | null = null;

  try {
    await session.withTransaction(async () => {
      const campaign = await Campaign.findOne({ isActive: true })
        .sort({ createdAt: -1 })
        .session(session);

      const now = new Date();
      let reward: RewardContext | null = null;
      let attribution: Attribution = { campaignId: null, campaignName: null };

      if (campaign) {
        attribution = {
          campaignId: campaign._id,
          campaignName: campaign.name,
        };
        const status = deriveCampaignStatus(campaign, now);

        if (status === "LIVE") {
          const position = campaign.allocatedCount + 1;
          const tier = findRewardTier(campaign.rewardTiers, position);

          if (position <= campaign.maximumRewards && tier) {
            campaign.allocatedCount = position;
            await campaign.save({ session });
            reward = rewardFromCampaign(campaign, position, tier);
          } else if (!campaign.allowGeneralWaitlist) {
            throw new ApiError(
              403,
              "CAMPAIGN_FULL",
              "Founding rewards are fully claimed and the general waitlist is closed.",
            );
          }
        } else if (!campaign.allowGeneralWaitlist) {
          throw new ApiError(
            403,
            "WAITLIST_CLOSED",
            "The waitlist is currently closed.",
          );
        }
      }

      const registrationNumber = await nextRegistrationNumber(session);
      const { payload } = buildPayload({
        input: options.input,
        meta: options.meta,
        normalizedEmail: options.normalizedEmail,
        registrationNumber,
        referrerId: options.referrerId,
        reward,
        attribution,
      });

      const doc = await createUser(payload, session);
      await recordReferral(
        options.referrerId,
        options.input.referralCode ?? "",
        String(doc._id),
        options.input.discoverySource ?? null,
        session,
      );

      outcome = buildOutcome({
        doc,
        attributionName: attribution.campaignName,
      });
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw mapRegistrationError(error);
  } finally {
    await session.endSession();
  }

  if (!outcome) {
    throw new ApiError(
      503,
      "REGISTRATION_FAILED",
      "We could not save your registration. Please try again.",
    );
  }

  const committed: RegisterOutcome = outcome;
  await deliverConfirmation(committed, options.settings);
  return committed;
}

async function registerWithAtomicCounter(options: {
  input: RegisterInput;
  meta: RegisterMeta;
  normalizedEmail: string;
  referrerId: Types.ObjectId | null;
  settings: Awaited<ReturnType<typeof getSiteSettings>>;
}): Promise<RegisterOutcome> {
  const now = new Date();
  const campaign = await Campaign.findOne({ isActive: true })
    .sort({ createdAt: -1 })
    .lean<CampaignLike>();

  let reward: RewardContext | null = null;
  let attribution: Attribution = { campaignId: null, campaignName: null };

  if (campaign) {
    attribution = { campaignId: campaign._id as Types.ObjectId, campaignName: campaign.name };
    const status = deriveCampaignStatus(campaign, now);

    if (status === "LIVE") {
      // Atomic conditional increment: only one concurrent registration can
      // receive any given position, even without transaction support.
      const updated = await Campaign.findOneAndUpdate(
        {
          _id: campaign._id,
          isActive: true,
          allocatedCount: { $lt: campaign.maximumRewards },
          startDate: { $lte: now },
          $or: [{ endDate: null }, { endDate: { $gte: now } }],
        },
        { $inc: { allocatedCount: 1 } },
        { returnDocument: "after" },
      ).lean<CampaignLike>();

      if (updated) {
        const position = updated.allocatedCount;
        const tier = findRewardTier(updated.rewardTiers, position);

        if (tier) {
          reward = rewardFromCampaign(updated, position, tier);
        } else {
          // Misconfigured tier coverage: release the position and fall back.
          await Campaign.updateOne(
            { _id: updated._id, allocatedCount: position },
            { $inc: { allocatedCount: -1 } },
          );
          if (!updated.allowGeneralWaitlist) {
            throw new ApiError(
              403,
              "CAMPAIGN_FULL",
              "Founding rewards are fully claimed and the general waitlist is closed.",
            );
          }
        }
      } else if (!campaign.allowGeneralWaitlist) {
        throw new ApiError(
          403,
          "CAMPAIGN_FULL",
          "Founding rewards are fully claimed and the general waitlist is closed.",
        );
      }
    } else if (!campaign.allowGeneralWaitlist) {
      throw new ApiError(403, "WAITLIST_CLOSED", "The waitlist is currently closed.");
    }
  }

  const registrationNumber = await nextRegistrationNumber();
  let doc: UserDoc | null = null;
  const referrerCode = options.input.referralCode?.toUpperCase() ?? "";

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const built = buildPayload({
      input: options.input,
      meta: options.meta,
      normalizedEmail: options.normalizedEmail,
      registrationNumber,
      referrerId: options.referrerId,
      reward,
      attribution,
    });

    try {
      doc = await createUser(built.payload);
      break;
    } catch (error) {
      const field = duplicateField(error);
      if ((field === "referralCode" || field === "claimCode") && attempt < 2) {
        continue;
      }

      if (reward) {
        await Campaign.updateOne(
          { _id: reward.campaignId, allocatedCount: reward.position },
          { $inc: { allocatedCount: -1 } },
        ).catch((rollbackError) => {
          console.error("[waitlist] Reward rollback failed:", rollbackError);
        });
      }
      throw mapRegistrationError(error);
    }
  }

  if (!doc) {
    if (reward) {
      await Campaign.updateOne(
        { _id: reward.campaignId, allocatedCount: reward.position },
        { $inc: { allocatedCount: -1 } },
      ).catch(() => undefined);
    }
    throw new ApiError(
      503,
      "REGISTRATION_FAILED",
      "We could not generate your codes. Please try again.",
    );
  }

  try {
    await recordReferral(
      options.referrerId,
      referrerCode,
      String(doc._id),
      options.input.discoverySource ?? null,
    );
  } catch (error) {
    // The user is already registered; don't fail their submission over an
    // optional referral attribution record.
    console.warn("[waitlist] Referral record failed:", (error as Error).message);
  }

  const outcome = buildOutcome({
    doc,
    attributionName: attribution.campaignName,
  });
  await deliverConfirmation(outcome, options.settings);
  return outcome;
}

export async function registerWaitlist(
  input: RegisterInput,
  meta: RegisterMeta = {},
): Promise<RegisterOutcome> {
  await connectDB();
  await ensureWaitlistIndexes();

  if (input.website) {
    throw new ApiError(400, "INVALID_SUBMISSION", "The form could not be submitted.");
  }

  const settings = await getSiteSettings();
  if (!settings.waitlistEnabled) {
    throw new ApiError(
      403,
      "WAITLIST_CLOSED",
      "The GLOWRATIO waitlist is currently closed. Please check back soon.",
    );
  }

  const normalizedEmail = normalizeEmail(input.email);
  const email = input.email.trim().toLowerCase();

  // Resolve the referrer before the duplicate check so using your own code is
  // reported clearly as a self-referral rather than a duplicate registration.
  let referrerId: Types.ObjectId | null = null;
  if (input.referralCode) {
    const referrer = await WaitlistUser.findOne({
      referralCode: input.referralCode.trim().toUpperCase(),
      isBlocked: false,
    })
      .select("_id normalizedEmail")
      .lean();

    if (referrer) {
      if (referrer.normalizedEmail === normalizedEmail) {
        throw new ApiError(
          400,
          "SELF_REFERRAL",
          "You cannot use your own referral code.",
        );
      }
      referrerId = referrer._id;
    }
  }

  const existing = await WaitlistUser.findOne({ normalizedEmail })
    .select("_id")
    .lean();
  if (existing) {
    throw new ApiError(
      409,
      "EMAIL_EXISTS",
      "This email is already on the waitlist. Use “Retrieve my registration” to view your details.",
    );
  }

  const normalizedInput: RegisterInput = { ...input, email };

  const options = {
    input: normalizedInput,
    meta,
    normalizedEmail,
    referrerId,
    settings,
  };

  if (await supportsTransactions()) {
    return registerInTransaction(options);
  }
  return registerWithAtomicCounter(options);
}
