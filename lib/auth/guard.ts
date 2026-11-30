import type { NextRequest } from "next/server";
import { Types } from "mongoose";
import { ApiError } from "@/lib/api/response";
import { connectDB } from "@/lib/db/connect";
import { AdminUser } from "@/lib/models/AdminUser";
import { AdminAuditLog } from "@/lib/models/AdminAuditLog";
import {
  ADMIN_COOKIE,
  verifyAdminToken,
  type AdminTokenPayload,
} from "@/lib/auth/session";

export type AdminSession = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "SUPERADMIN";
};

function sessionFromToken(payload: AdminTokenPayload): AdminSession {
  return {
    id: String(payload.sub),
    name: "",
    email: payload.email,
    role: payload.role,
  };
}

/**
 * Validates the signed session cookie *and* the admin record on every request.
 * Disabling an admin immediately invalidates their existing token.
 */
export async function getAdminFromRequest(
  request: NextRequest,
): Promise<AdminSession | null> {
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const payload = await verifyAdminToken(token);
  if (!payload || !Types.ObjectId.isValid(String(payload.sub))) return null;

  await connectDB();
  const admin = await AdminUser.findById(payload.sub).lean();
  if (!admin || !admin.isActive) return null;

  return {
    id: String(admin._id),
    name: admin.name,
    email: admin.email,
    role: admin.role,
  };
}

export async function requireAdmin(request: NextRequest): Promise<AdminSession> {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    throw new ApiError(401, "UNAUTHORIZED", "Admin authentication required.");
  }
  return admin;
}

export function requireSuperAdmin(admin: AdminSession): void {
  if (admin.role !== "SUPERADMIN") {
    throw new ApiError(
      403,
      "FORBIDDEN",
      "This action requires a super-administrator account.",
    );
  }
}

export async function writeAuditLog(
  adminId: string,
  action: string,
  entityType: string,
  entityId?: string | null,
  metadata?: Record<string, unknown> | null,
): Promise<void> {
  try {
    await AdminAuditLog.create({
      adminId,
      action,
      entityType,
      entityId: entityId ?? null,
      metadata: metadata ?? null,
    });
  } catch (error) {
    // Auditing must never block the actual admin operation.
    console.warn("[audit] Failed to write log:", (error as Error).message);
  }
}

export function tokenSessionFallback(payload: AdminTokenPayload): AdminSession {
  return sessionFromToken(payload);
}
