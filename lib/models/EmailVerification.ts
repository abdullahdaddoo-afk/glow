import { Schema, model, models, type Model } from "mongoose";

export interface IEmailVerification {
  email: string;
  normalizedEmail: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const EmailVerificationSchema = new Schema<IEmailVerification>(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    normalizedEmail: { type: String, required: true, index: true },
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

EmailVerificationSchema.index({ tokenHash: 1 }, { unique: true });
// TTL index: MongoDB removes expired requests automatically.
EmailVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 });

export const EmailVerification =
  (models.EmailVerification as Model<IEmailVerification>) ||
  model<IEmailVerification>("EmailVerification", EmailVerificationSchema);
