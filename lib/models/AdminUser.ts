import { Schema, model, models, type Model } from "mongoose";

export type AdminRole = "ADMIN" | "SUPERADMIN";

export interface IAdminUser {
  name: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  isActive: boolean;
  lastLogin?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const AdminUserSchema = new Schema<IAdminUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 320,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["ADMIN", "SUPERADMIN"], default: "ADMIN" },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date, default: null },
  },
  { timestamps: true },
);

AdminUserSchema.index({ email: 1 }, { unique: true });

export const AdminUser =
  (models.AdminUser as Model<IAdminUser>) ||
  model<IAdminUser>("AdminUser", AdminUserSchema);
