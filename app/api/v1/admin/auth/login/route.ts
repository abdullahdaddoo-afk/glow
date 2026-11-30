import type { NextRequest } from "next/server";
import { ApiError, apiRoute, ok } from "@/lib/api/response";
import {
  assertTrustedOrigin,
  getClientIp,
  readJsonBody,
} from "@/lib/api/request";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { setAdminSessionCookie } from "@/lib/api/cookies";
import { verifyPassword } from "@/lib/auth/password";
import { createAdminToken } from "@/lib/auth/session";
import { writeAuditLog } from "@/lib/auth/guard";
import { connectDB } from "@/lib/db/connect";
import { AdminUser } from "@/lib/models/AdminUser";
import { adminLoginSchema } from "@/lib/validation/admin";

export const POST = apiRoute(async (request: NextRequest) => {
  assertTrustedOrigin(request);
  const ip = getClientIp(request);
  enforceRateLimit(`admin-login:${ip}`, 10, 15 * 60_000);

  const input = await readJsonBody(request, adminLoginSchema);
  const email = input.email.toLowerCase();
  enforceRateLimit(`admin-login-email:${email}`, 5, 15 * 60_000);

  await connectDB();
  const admin = await AdminUser.findOne({ email }).select("+passwordHash");

  const valid = admin
    ? await verifyPassword(input.password, admin.passwordHash)
    : false;

  if (!admin || !valid || !admin.isActive) {
    throw new ApiError(
      401,
      "INVALID_CREDENTIALS",
      "Email or password is incorrect.",
    );
  }

  admin.lastLogin = new Date();
  await admin.save();

  const token = await createAdminToken({
    id: String(admin._id),
    email: admin.email,
    role: admin.role,
  });

  await writeAuditLog(String(admin._id), "ADMIN_LOGIN", "AdminUser", String(admin._id));

  const response = ok({
    admin: {
      id: String(admin._id),
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
  setAdminSessionCookie(response, token);
  return response;
});
