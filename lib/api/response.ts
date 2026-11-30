import { NextResponse, type NextRequest, connection } from "next/server";
import { unstable_rethrow } from "next/navigation";

export type FieldIssue = { path: string; message: string };

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function ok(data: unknown, init?: ResponseInit): NextResponse {
  return NextResponse.json({ data }, init);
}

export function errorResponse(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      },
      { status: error.status },
    );
  }

  console.error("[api] Unhandled error:", error);

  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "Something went wrong. Please try again.",
      },
    },
    { status: 500 },
  );
}

/** Wraps a route handler so every failure returns the same JSON shape. */
export function apiRoute<TContext = unknown>(
  handler: (request: NextRequest, context: TContext) => Promise<Response>,
): (request: NextRequest, context: TContext) => Promise<Response> {
  return async (request: NextRequest, context: TContext) => {
    try {
      // Route handlers are request-time endpoints: they must never be
      // prerendered into static responses at build time. Tests invoke
      // handlers directly, outside a Next request context, so skip there.
      if (process.env.NODE_ENV !== "test") {
        await connection();
      }
      return await handler(request, context);
    } catch (error) {
      // Let Next.js handle its own prerender/render interrupts; only turn
      // application errors into JSON responses.
      unstable_rethrow(error);
      return errorResponse(error);
    }
  };
}
