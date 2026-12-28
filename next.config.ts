import type { NextConfig } from "next";

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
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
      { source: '/housing-insights', destination: '/life/housing', permanent: false },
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
