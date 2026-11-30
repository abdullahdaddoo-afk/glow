import type { NextRequest } from "next/server";
import type { ZodType } from "zod";
import { ApiError, type FieldIssue } from "@/lib/api/response";

const MAX_BODY_BYTES = 20_000;

export async function readJsonBody<T>(
  request: NextRequest,
  schema: ZodType<T>,
): Promise<T> {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Expected a JSON request body.");
  }

  const declaredLength = Number(request.headers.get("content-length") || "0");
  if (declaredLength > MAX_BODY_BYTES) {
    throw new ApiError(413, "PAYLOAD_TOO_LARGE", "Request body is too large.");
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    throw new ApiError(413, "PAYLOAD_TOO_LARGE", "Request body is too large.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    const issues: FieldIssue[] = result.error.issues.map((issue) => ({
      path: issue.path.join(".") || "form",
      message: issue.message,
    }));
    throw new ApiError(
      422,
      "VALIDATION_ERROR",
      "Please check the highlighted fields and try again.",
      issues,
    );
  }

  return result.data;
}

export function readQuery<T>(request: NextRequest, schema: ZodType<T>): T {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const result = schema.safeParse(params);

  if (!result.success) {
    const issues: FieldIssue[] = result.error.issues.map((issue) => ({
      path: issue.path.join(".") || "query",
      message: issue.message,
    }));
    throw new ApiError(422, "INVALID_QUERY", "Invalid query parameters.", issues);
  }

  return result.data;
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "local";
}

/**
 * Reject cross-site state-changing requests when an Origin header is present.
 * SameSite cookies are the primary defence; this adds a cheap second layer.
 */
export function assertTrustedOrigin(request: NextRequest): void {
  if (request.method === "GET" || request.method === "HEAD") return;

  const origin = request.headers.get("origin");
  if (!origin) return;

  const allowed = new Set<string>([request.nextUrl.origin]);
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured) {
    try {
      allowed.add(new URL(configured).origin);
    } catch {
      // Ignore malformed app URL.
    }
  }

  if (!allowed.has(origin)) {
    throw new ApiError(403, "INVALID_ORIGIN", "Request origin is not allowed.");
  }
}
