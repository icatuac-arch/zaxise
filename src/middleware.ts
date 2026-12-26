import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Middleware to handle case-insensitive URL redirects.
 * Next.js config redirects are case-insensitive which can cause loops,
 * so we handle uppercase paths here with an exact case check.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Redirect uppercase paths to lowercase (e.g. /DEALS → /deals)
  if (pathname !== pathname.toLowerCase() && !pathname.startsWith("/api/") && !pathname.startsWith("/_next/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.toLowerCase();
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all paths except static files and api
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
