import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/auth/session";

/**
 * Optimistic gate only: it verifies the signed cookie signature but not the
 * database record. Every admin API route also calls requireAdmin(), which
 * checks the admin exists and is active.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const payload = await verifyAdminToken(token);

  if (pathname.startsWith("/api/v1/admin")) {
    if (pathname === "/api/v1/admin/auth/login") {
      return NextResponse.next();
    }

    if (!payload) {
      return NextResponse.json(
        {
          error: {
            code: "UNAUTHORIZED",
            message: "Admin authentication required.",
          },
        },
        { status: 401 },
      );
    }
    return NextResponse.next();
  }

  if (pathname === "/admin/login") {
    if (payload) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  if (!payload) {
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/v1/admin/:path*"],
};
