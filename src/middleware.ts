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

  // Nonce-based CSP — no unsafe-inline, no unsafe-eval
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const cspHeader = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://vercel.live https://*.vercel-scripts.com`,
    `style-src 'self' 'nonce-${nonce}' https://fonts.googleapis.com https://cdnjs.cloudflare.com`,
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https: http:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://vercel.live https://*.vercel-scripts.com",
    "frame-src 'self' https://vercel.live",
    "media-src 'self' blob:",
    `worker-src 'self' blob: https://cdnjs.cloudflare.com https://cdn.jsdelivr.net`,
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", cspHeader);

  return response;
}

export const config = {
  matcher: [
    // Match all paths except static files and api
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
