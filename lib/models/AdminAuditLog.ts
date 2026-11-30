import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IAdminAuditLog {
  adminId: Types.ObjectId;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: Date;
}

const AdminAuditLogSchema = new Schema<IAdminAuditLog>(
  {
    adminId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true, index: true },
    action: { type: String, required: true, maxlength: 120 },
    entityType: { type: String, required: true, maxlength: 80 },
    entityId: { type: String, default: null },
    metadata: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

AdminAuditLogSchema.index({ createdAt: -1 });

export const AdminAuditLog =
  (models.AdminAuditLog as Model<IAdminAuditLog>) ||
  model<IAdminAuditLog>("AdminAuditLog", AdminAuditLogSchema);
