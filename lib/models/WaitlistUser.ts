import { Schema, model, models, type Model, type Types } from "mongoose";
import type { RewardType } from "@/lib/types";

export type RegistrationStatus = "WAITLIST" | "REWARDED" | "BLOCKED";
export type ContactStatus = "NEW" | "CONTACTED" | "INVITED";

export interface IWaitlistUser {
  firstName?: string | null;
  email: string;
  normalizedEmail: string;
  country?: string | null;
  gender?: string | null;
  discoverySource?: string | null;
  marketingConsent: boolean;
  referralCode: string;
  referredBy?: Types.ObjectId | null;
  registrationNumber: number;
  rewardPosition?: number | null;
  rewardTierId?: Types.ObjectId | null;
  claimCode?: string | null;
  rewardType?: RewardType | null;
  rewardValue?: string | null;
  discountPercentage?: number | null;
  freeAccessDuration?: string | null;
  rewardDescription?: string | null;
  rewardTerms?: string | null;
  campaignId?: Types.ObjectId | null;
  campaignName?: string | null;
  registrationStatus: RegistrationStatus;
  contactStatus: ContactStatus;
  rewardRedeemed: boolean;
  emailVerified: boolean;
  isBlocked: boolean;
  utm?: {
    source?: string | null;
    medium?: string | null;
    campaign?: string | null;
    content?: string | null;
    term?: string | null;
  } | null;
  landingPage?: string | null;
  ipHash?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const UtmSchema = new Schema(
  {
    source: { type: String, maxlength: 200, default: null },
    medium: { type: String, maxlength: 200, default: null },
    campaign: { type: String, maxlength: 200, default: null },
    content: { type: String, maxlength: 200, default: null },
    term: { type: String, maxlength: 200, default: null },
  },
  { _id: false },
);

const WaitlistUserSchema = new Schema<IWaitlistUser>(
  {
    firstName: { type: String, trim: true, maxlength: 80, default: null },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 320 },
    normalizedEmail: { type: String, required: true, trim: true, maxlength: 320 },
    country: { type: String, trim: true, maxlength: 80, default: null },
    gender: { type: String, trim: true, maxlength: 40, default: null },
    discoverySource: { type: String, trim: true, maxlength: 60, default: null },
    marketingConsent: { type: Boolean, default: false },
    referralCode: { type: String, required: true, trim: true, uppercase: true },
    referredBy: { type: Schema.Types.ObjectId, ref: "WaitlistUser", default: null },
    registrationNumber: { type: Number, required: true, min: 1 },
    rewardPosition: { type: Number, default: null, min: 1 },
    rewardTierId: { type: Schema.Types.ObjectId, default: null },
    claimCode: { type: String, default: null, trim: true, uppercase: true },
    rewardType: {
      type: String,
      enum: ["FREE_PREMIUM", "DISCOUNT", "CUSTOM", null],
      default: null,
    },
    rewardValue: { type: String, default: null },
    discountPercentage: { type: Number, default: null, min: 0, max: 100 },
    freeAccessDuration: { type: String, default: null },
    rewardDescription: { type: String, default: null },
    rewardTerms: { type: String, default: null },
    campaignId: { type: Schema.Types.ObjectId, ref: "Campaign", default: null },
    campaignName: { type: String, default: null, maxlength: 120 },
    registrationStatus: {
      type: String,
      enum: ["WAITLIST", "REWARDED", "BLOCKED"],
      default: "WAITLIST",
      index: true,
    },
    contactStatus: {
      type: String,
      enum: ["NEW", "CONTACTED", "INVITED"],
      default: "NEW",
      index: true,
    },
    rewardRedeemed: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false, index: true },
    utm: { type: UtmSchema, default: null },
    landingPage: { type: String, maxlength: 1000, default: null },
    ipHash: { type: String, maxlength: 64, default: null },
  },
  { timestamps: true },
);

WaitlistUserSchema.index({ normalizedEmail: 1 }, { unique: true });
WaitlistUserSchema.index({ referralCode: 1 }, { unique: true });
WaitlistUserSchema.index({ registrationNumber: 1 }, { unique: true });
WaitlistUserSchema.index(
  { campaignId: 1, rewardPosition: 1 },
  {
    unique: true,
    partialFilterExpression: { rewardPosition: { $type: "number" } },
  },
);
WaitlistUserSchema.index(
  { claimCode: 1 },
  {
    unique: true,
    partialFilterExpression: { claimCode: { $type: "string" } },
  },
);
WaitlistUserSchema.index({ referredBy: 1 });
WaitlistUserSchema.index({ createdAt: -1 });
WaitlistUserSchema.index({ discoverySource: 1 });
WaitlistUserSchema.index({ country: 1 });

export const WaitlistUser =
  (models.WaitlistUser as Model<IWaitlistUser>) ||
  model<IWaitlistUser>("WaitlistUser", WaitlistUserSchema);
