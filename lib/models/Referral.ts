import { Schema, model, models, type Model, type Types } from "mongoose";

export type ReferralStatus = "VISIT" | "REGISTERED" | "CONVERTED" | "VOID";

export interface IReferral {
  referralCode: string;
  referrerId: Types.ObjectId;
  referredUserId?: Types.ObjectId | null;
  status: ReferralStatus;
  source?: string | null;
  landingPage?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  ipHash?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const ReferralSchema = new Schema<IReferral>(
  {
    referralCode: { type: String, required: true, trim: true, uppercase: true },
    referrerId: {
      type: Schema.Types.ObjectId,
      ref: "WaitlistUser",
      required: true,
      index: true,
    },
    referredUserId: {
      type: Schema.Types.ObjectId,
      ref: "WaitlistUser",
      default: null,
    },
    status: {
      type: String,
      enum: ["VISIT", "REGISTERED", "CONVERTED", "VOID"],
      default: "REGISTERED",
      index: true,
    },
    source: { type: String, default: null, maxlength: 120 },
    landingPage: { type: String, default: null, maxlength: 1000 },
    utmSource: { type: String, default: null, maxlength: 200 },
    utmMedium: { type: String, default: null, maxlength: 200 },
    utmCampaign: { type: String, default: null, maxlength: 200 },
    ipHash: { type: String, default: null, maxlength: 64 },
  },
  { timestamps: true },
);

ReferralSchema.index(
  { referredUserId: 1 },
  {
    unique: true,
    partialFilterExpression: { referredUserId: { $type: "objectId" } },
  },
);
ReferralSchema.index({ referralCode: 1, createdAt: -1 });

export const Referral =
  (models.Referral as Model<IReferral>) ||
  model<IReferral>("Referral", ReferralSchema);
