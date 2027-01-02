import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/* Valid /travel/country/ slugs — full slugs + ISO short codes */
const VALID_COUNTRY_SLUGS = new Set([
  "argentina","australia","austria","brazil","cambodia","canada","china","colombia",
  "costa-rica","croatia","cuba","czech-republic","denmark","ecuador","egypt","finland",
  "france","germany","greece","hungary","iceland","india","indonesia","ireland","israel",
  "italy","jamaica","japan","jordan","kenya","laos","malaysia","maldives","mexico",
  "morocco","myanmar","nepal","netherlands","new-zealand","norway","oman","panama","peru",
  "philippines","poland","portugal","romania","russia","singapore","south-africa",
  "south-korea","spain","sri-lanka","sweden","switzerland","tanzania","thailand","tunisia",
  "turkey","uae","united-kingdom","united-states","vietnam",
  /* ISO short codes */
  "jp","it","fr","th","us","in","sg","ae","au","uk","gb","de","es","kr","my","id","vn",
  "ch","nz","ca","mx","br","za","eg","tr","gr","pt","nl","at",
]);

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

  // Redirect /classifieds?q= and /classifieds?category= to /near-me
  if (pathname === "/classifieds") {
    const q = request.nextUrl.searchParams.get("q");
    const category = request.nextUrl.searchParams.get("category");
    if (q || category) {
      const url = request.nextUrl.clone();
      url.pathname = "/near-me";
      // Keep the same query params
      return NextResponse.redirect(url, 307);
    }
  }

  // Classifieds metro validation — 404 for bogus metro slugs
  const VALID_METROS = new Set([
    "bay-area","los-angeles","la","new-york","chicago","dallas","houston","austin",
    "seattle","dc","atlanta","boston","denver","detroit","miami","orlando","tampa",
    "philadelphia","phoenix","san-diego","minneapolis","raleigh","charlotte","columbus",
    "nashville","new-jersey","south-florida","portland","sacramento",
  ]);
  const classifiedsMatch = pathname.match(/^\/classifieds\/([^/]+)$/);
  if (classifiedsMatch && !VALID_METROS.has(classifiedsMatch[1])) {
    const notFoundUrl = new URL("/not-found", request.url);
    return NextResponse.rewrite(notFoundUrl, { status: 404 });
  }

  // Travel country slug validation — 404 before PPR sends 200 shell for bogus slugs
  const countryMatch = pathname.match(/^\/travel\/country\/([^/]+)/);
  if (countryMatch && !VALID_COUNTRY_SLUGS.has(countryMatch[1])) {
    const notFoundUrl = new URL("/not-found", request.url);
    return NextResponse.rewrite(notFoundUrl, { status: 404 });
  }

  // CSP — unsafe-inline required: Next.js generates dynamic inline scripts
  // (Turbopack loader, React flight data, timing) that can't be hashed or nonced
  // without async layout (breaks 1968 static pages with cacheComponents:true)
  const cspHeader = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://vercel.live https://*.vercel-scripts.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https: http:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://vercel.live https://*.vercel-scripts.com",
    "frame-src 'self' https://vercel.live",
    "media-src 'self' blob:",
    "worker-src 'self' blob: https://cdnjs.cloudflare.com https://cdn.jsdelivr.net",
  ].join("; ");

  const response = NextResponse.next();
  response.headers.set("Content-Security-Policy", cspHeader);

  return response;
}

export const config = {
  matcher: [
    // Match all paths except static files and api
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
