import { Schema, model, models, type Model, type Types } from "mongoose";
import type { RewardType } from "@/lib/types";

export interface IRewardTier {
  _id: Types.ObjectId;
  startPosition: number;
  endPosition: number;
  rewardType: RewardType;
  discountPercentage?: number | null;
  freeAccessDuration?: string | null;
  rewardDescription?: string | null;
}

export interface ICampaign {
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  maximumRewards: number;
  startDate: Date;
  endDate?: Date | null;
  rewardTiers: IRewardTier[];
  allocatedCount: number;
  allowGeneralWaitlist: boolean;
  terms: string;
  createdAt: Date;
  updatedAt: Date;
}

const RewardTierSchema = new Schema<IRewardTier>(
  {
    startPosition: { type: Number, required: true, min: 1 },
    endPosition: { type: Number, required: true, min: 1 },
    rewardType: {
      type: String,
      required: true,
      enum: ["FREE_PREMIUM", "DISCOUNT", "CUSTOM"],
    },
    discountPercentage: { type: Number, default: null, min: 0, max: 100 },
    freeAccessDuration: { type: String, default: null, maxlength: 120 },
    rewardDescription: { type: String, default: null, maxlength: 500 },
  },
  { _id: true },
);

const CampaignSchema = new Schema<ICampaign>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    description: { type: String, default: "", maxlength: 2000 },
    isActive: { type: Boolean, default: false, index: true },
    maximumRewards: { type: Number, required: true, min: 1, max: 1_000_000 },
    startDate: { type: Date, required: true, default: Date.now },
    endDate: { type: Date, default: null },
    rewardTiers: {
      type: [RewardTierSchema],
      default: [],
      validate: {
        validator: (tiers: IRewardTier[]) => tiers.length > 0,
        message: "At least one reward tier is required.",
      },
    },
    allocatedCount: { type: Number, default: 0, min: 0 },
    allowGeneralWaitlist: { type: Boolean, default: true },
    terms: { type: String, default: "", maxlength: 4000 },
  },
  { timestamps: true },
);

CampaignSchema.index({ slug: 1 }, { unique: true });
CampaignSchema.index({ isActive: 1, createdAt: -1 });

export const Campaign =
  (models.Campaign as Model<ICampaign>) ||
  model<ICampaign>("Campaign", CampaignSchema);
