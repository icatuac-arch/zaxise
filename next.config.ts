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
      { source: '/guides/:slug', destination: '/rent-or-buy/guides/:slug', permanent: true },
      { source: '/quiz/:slug', destination: '/time/quiz/:slug', permanent: true },
      { source: '/DEALS', destination: '/deals', permanent: true },
      { source: '/classic', destination: '/', permanent: true },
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
