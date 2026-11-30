import type { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_SECONDS,
  WAITLIST_COOKIE,
  WAITLIST_SESSION_SECONDS,
  sessionCookieOptions,
} from "@/lib/auth/session";

export function setAdminSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(
    ADMIN_COOKIE,
    token,
    sessionCookieOptions(ADMIN_SESSION_SECONDS),
  );
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_COOKIE, "", {
    ...sessionCookieOptions(0),
    maxAge: 0,
  });
}

export function setWaitlistSessionCookie(
  response: NextResponse,
  token: string,
): void {
  response.cookies.set(
    WAITLIST_COOKIE,
    token,
    sessionCookieOptions(WAITLIST_SESSION_SECONDS),
  );
}
