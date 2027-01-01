import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import GlobalNav from "@/components/GlobalNav";
import GlobalFooter from "@/components/GlobalFooter";
import GlobalAds from "@/components/GlobalAds";
import ThemeSync from "@/components/ThemeSync";
import { MetroProvider } from "@/lib/MetroContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Jayoti — Life. Simplified.",
    template: "%s | Jayoti",
  },
  description:
    "Discover Indian events across America, stay connected to home, find useful tools and make everyday life a little easier.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://zaxise.vercel.app"),
  openGraph: {
    title: "Jayoti — Life. Simplified.",
    description:
      "Events, deals, tools, time zones, travel, and more — all in one place for the Indian-American community.",
    type: "website",
    siteName: "Jayoti",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jayoti — Life. Simplified.",
    description: "The everyday digital companion for Indian-Americans.",
  },
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  other: {
    "application-name": "Jayoti",
  },
};

export const viewport: Viewport = {
  themeColor: "#14234B",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="luminous-blue"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Preload Indic script fonts for festival greetings — prevents tofu on first paint */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500&family=Noto+Sans+Bengali:wght@400;500&family=Noto+Sans+Kannada:wght@400;500&family=Noto+Sans+Telugu:wght@400;500&family=Noto+Sans+Malayalam:wght@400;500&family=Noto+Sans+Gurmukhi:wght@400;500&family=Noto+Sans+Tamil:wght@400;500&display=swap" />
        {/* Resolve theme before first paint to prevent flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("jayoti-theme");if(t&&/^(luminous-blue|cherry-burgundy|ocean-blue)$/.test(t)){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})()`,
          }}
        />
        {/* Structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Jayoti",
              alternateName: "Life. Simplified.",
              url: process.env.NEXT_PUBLIC_SITE_URL || "https://zaxise.vercel.app",
              description: "The everyday digital companion for Indian-Americans. Events, deals, tools, travel, immigration guides, and more.",
              potentialAction: {
                "@type": "SearchAction",
                target: (process.env.NEXT_PUBLIC_SITE_URL || "https://zaxise.vercel.app") + "/search?q={search_term_string}",
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <MetroProvider>
          <ThemeSync />
          <Suspense>
            <GlobalNav />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Suspense>
            <GlobalAds />
          </Suspense>
          <Suspense>
            <GlobalFooter />
          </Suspense>
        </MetroProvider>
      </body>
    </html>
  );
}
