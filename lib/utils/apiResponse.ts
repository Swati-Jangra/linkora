import { NextResponse } from "next/server";

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(message: string, code: string, status = 400) {
  return NextResponse.json({ success: false, message, code }, { status });
}

/**
 * Wraps a route handler so unexpected exceptions never leak stack traces or
 * internal details to the client. Logs the real error server-side.
 */
export function withErrorHandling(
  handler: (req: Request) => Promise<Response>
) {
  return async (req: Request) => {
    try {
      return await handler(req);
    } catch (err) {
      console.error("[api-error]", err);
      return apiError(
        "Something went wrong. Please try again.",
        "INTERNAL_ERROR",
        500
      );
    }
  };
}
