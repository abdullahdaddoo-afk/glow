import { jwtVerify, SignJWT, type JWTPayload } from "jose";
import { getAuthSecret } from "@/lib/env";

export const ADMIN_COOKIE = "glow_admin";
export const WAITLIST_COOKIE = "glow_pass";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 8;
export const WAITLIST_SESSION_SECONDS = 60 * 60 * 24 * 30;

const ISSUER = "glowratio";
const ADMIN_AUDIENCE = "glowratio-admin";
const WAITLIST_AUDIENCE = "glowratio-waitlist";

export type AdminTokenPayload = JWTPayload & {
  type: "admin";
  email: string;
  role: "ADMIN" | "SUPERADMIN";
};

export type WaitlistTokenPayload = JWTPayload & {
  type: "waitlist";
};

export async function createAdminToken(admin: {
  id: string;
  email: string;
  role: "ADMIN" | "SUPERADMIN";
}): Promise<string> {
  return new SignJWT({ type: "admin", email: admin.email, role: admin.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(admin.id)
    .setIssuer(ISSUER)
    .setAudience(ADMIN_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function verifyAdminToken(
  token: string | undefined | null,
): Promise<AdminTokenPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), {
      issuer: ISSUER,
      audience: ADMIN_AUDIENCE,
    });
    if (payload.type !== "admin" || !payload.sub) return null;
    return payload as AdminTokenPayload;
  } catch {
    return null;
  }
}

export async function createWaitlistToken(userId: string): Promise<string> {
  return new SignJWT({ type: "waitlist" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(WAITLIST_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${WAITLIST_SESSION_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function verifyWaitlistToken(
  token: string | undefined | null,
): Promise<WaitlistTokenPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), {
      issuer: ISSUER,
      audience: WAITLIST_AUDIENCE,
    });
    if (payload.type !== "waitlist" || !payload.sub) return null;
    return payload as WaitlistTokenPayload;
  } catch {
    return null;
  }
}

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
