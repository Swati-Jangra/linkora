import { NextResponse, type NextRequest } from "next/server";

// Kept as a plain constant (not imported from lib/auth/session) so this file
// stays free of the jsonwebtoken import chain, which relies on Node APIs
// unavailable in the Edge Runtime that middleware runs under.
const SESSION_COOKIE_NAME = "postpilot_session";

const PROTECTED_PREFIXES = ["/dashboard", "/onboarding"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));

  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Full JWT verification happens server-side in route handlers / layouts
  // (jsonwebtoken relies on Node crypto, which isn't available in the edge
  // runtime middleware uses by default). This check only gates on presence
  // of a session cookie to avoid rendering protected pages with no cookie.
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/onboarding/:path*"],
};
