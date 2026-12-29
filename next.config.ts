import type { NextConfig } from "next";

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://vercel.live https://*.vercel-scripts.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https: http:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://vercel.live https://*.vercel-scripts.com; frame-src 'self' https://vercel.live; media-src 'self' blob:; worker-src 'self' blob: https://cdnjs.cloudflare.com https://cdn.jsdelivr.net" },
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  trailingSlash: false,
  async redirects() {
    return [
      { source: '/places', destination: '/near-me', permanent: true },
      { source: '/events', destination: 'https://indianprograms.com', permanent: false },
      { source: '/events/:id', destination: 'https://indianprograms.com/e/:id', permanent: true },
      { source: '/guides', destination: '/life', permanent: true },
      { source: '/guides/affordability', destination: '/rent-or-buy/guides/affordability', permanent: true },
      { source: '/guides/mortgage-types', destination: '/rent-or-buy/guides/mortgage-types', permanent: true },
      { source: '/guides/visa', destination: '/life/visa-immigration', permanent: true },
      { source: '/quiz', destination: '/time/quiz', permanent: true },
      { source: '/quiz/:slug', destination: '/time/quiz/:slug', permanent: true },
      { source: '/classic', destination: '/', permanent: true },
      { source: '/time/eclipse-calendar', destination: '/time/eclipses', permanent: true },
      { source: '/eclipse-calendar', destination: '/time/eclipses', permanent: true },
      { source: '/travel/country/united-arab-emirates', destination: '/travel/country/uae', permanent: true },
      { source: '/housing-insights', destination: '/life/housing-insights', permanent: false },
      { source: '/calc/rent-or-buy', destination: '/rent-or-buy', permanent: true },
      // /near-me/search handled by src/app/near-me/search/page.tsx (preserves query params)
      { source: '/life/visa-immigration', destination: '/life/immigration', permanent: true },
      { source: '/life/tax-resources', destination: '/life/money', permanent: true },
      { source: '/calc/tax', destination: '/calc/salary', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
// housing-insights redirect added at runtime
