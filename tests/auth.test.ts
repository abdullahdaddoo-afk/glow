import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/response";
import { AdminUser } from "@/lib/models/AdminUser";
import {
  hashPassword,
  passwordProblems,
  verifyPassword,
} from "@/lib/auth/password";
import {
  ADMIN_COOKIE,
  createAdminToken,
  verifyAdminToken,
} from "@/lib/auth/session";
import {
  requireAdmin,
  requireSuperAdmin,
  type AdminSession,
} from "@/lib/auth/guard";
import { GET as dashboardGET } from "@/app/api/v1/admin/dashboard/route";
import { POST as loginPOST } from "@/app/api/v1/admin/auth/login/route";

async function createAdmin(overrides: {
  role?: "ADMIN" | "SUPERADMIN";
  isActive?: boolean;
} = {}) {
  return AdminUser.create({
    name: "Test Admin",
    email: `admin.${Date.now()}@glowratio.test`,
    passwordHash: await hashPassword("StrongPassword123"),
    role: overrides.role ?? "SUPERADMIN",
    isActive: overrides.isActive ?? true,
  });
}

describe("admin authentication", () => {
  it("hashes and verifies passwords", async () => {
    const hash = await hashPassword("StrongPassword123");
    expect(hash).not.toContain("StrongPassword123");
    expect(await verifyPassword("StrongPassword123", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
    expect(passwordProblems("short")).not.toHaveLength(0);
    expect(passwordProblems("StrongPassword123")).toHaveLength(0);
  });

  it("signs, verifies and rejects tampered session tokens", async () => {
    const admin = await createAdmin();
    const token = await createAdminToken({
      id: String(admin._id),
      email: admin.email,
      role: admin.role,
    });

    const payload = await verifyAdminToken(token);
    expect(payload?.sub).toBe(String(admin._id));
    expect(payload?.role).toBe("SUPERADMIN");

    expect(await verifyAdminToken(`${token}tampered`)).toBeNull();
    expect(await verifyAdminToken(undefined)).toBeNull();
  });

  it("accepts a valid cookie and rejects missing or disabled admin sessions", async () => {
    const admin = await createAdmin();
    const token = await createAdminToken({
      id: String(admin._id),
      email: admin.email,
      role: admin.role,
    });

    const request = new NextRequest("http://localhost:3000/api/v1/admin/dashboard", {
      headers: { cookie: `${ADMIN_COOKIE}=${token}` },
    });

    const session = await requireAdmin(request);
    expect(session.email).toBe(admin.email);
    expect(session.role).toBe("SUPERADMIN");

    const anonymous = new NextRequest(
      "http://localhost:3000/api/v1/admin/dashboard",
    );
    await expect(requireAdmin(anonymous)).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });

    admin.isActive = false;
    await admin.save();

    const disabled = new NextRequest(
      "http://localhost:3000/api/v1/admin/dashboard",
      { headers: { cookie: `${ADMIN_COOKIE}=${token}` } },
    );
    await expect(requireAdmin(disabled)).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("enforces super-admin-only actions", async () => {
    const admin = await createAdmin({ role: "ADMIN" });
    const session: AdminSession = {
      id: String(admin._id),
      name: admin.name,
      email: admin.email,
      role: admin.role,
    };

    expect(() => requireSuperAdmin(session)).toThrowError(ApiError);

    const superAdmin = await createAdmin({ role: "SUPERADMIN" });
    expect(() =>
      requireSuperAdmin({
        id: String(superAdmin._id),
        name: superAdmin.name,
        email: superAdmin.email,
        role: superAdmin.role,
      }),
    ).not.toThrow();
  });

  it("returns 401 for unauthenticated admin API access", async () => {
    const request = new NextRequest("http://localhost:3000/api/v1/admin/dashboard");
    const handler = dashboardGET as unknown as (
      request: NextRequest,
    ) => Promise<Response>;
    const response = await handler(request);
    expect(response.status).toBe(401);

    const payload = await response.json();
    expect(payload.error.code).toBe("UNAUTHORIZED");
  });

  it("logs an admin in and sets an HTTP-only cookie", async () => {
    const password = "StrongPassword123";
    const admin = await createAdmin();
    admin.passwordHash = await hashPassword(password);
    await admin.save();

    const request = new NextRequest(
      "http://localhost:3000/api/v1/admin/auth/login",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "http://localhost:3000",
        },
        body: JSON.stringify({ email: admin.email, password }),
      },
    );

    const handler = loginPOST as unknown as (
      request: NextRequest,
    ) => Promise<Response>;
    const response = await handler(request);

    expect(response.status).toBe(200);
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${ADMIN_COOKIE}=`);
    expect(setCookie.toLowerCase()).toContain("httponly");
    expect(setCookie.toLowerCase()).toContain("samesite=lax");
  });

  it("rejects an incorrect password", async () => {
    const admin = await createAdmin();
    admin.passwordHash = await hashPassword("StrongPassword123");
    await admin.save();

    const request = new NextRequest(
      "http://localhost:3000/api/v1/admin/auth/login",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "http://localhost:3000",
        },
        body: JSON.stringify({ email: admin.email, password: "WrongPassword123" }),
      },
    );

    const handler = loginPOST as unknown as (
      request: NextRequest,
    ) => Promise<Response>;
    const response = await handler(request);
    expect(response.status).toBe(401);
  });
});
