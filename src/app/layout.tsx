import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import GlobalNav from "@/components/GlobalNav";
import GlobalFooter from "@/components/GlobalFooter";
import ThemeSync from "@/components/ThemeSync";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Jayoti — Life. Simplified.",
  description:
    "Discover Indian events across America, stay connected to home, find useful tools and make everyday life a little easier.",
  openGraph: {
    title: "Jayoti — Life. Simplified.",
    description:
      "Events, deals, tools, time zones, travel, and more — all in one place for the Indian-American community.",
    type: "website",
    url: "https://jayoti.com",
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
        {/* Resolve theme before first paint to prevent flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("jayoti-theme");if(t&&/^(luminous-blue|cherry-burgundy|ocean-blue)$/.test(t)){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <ThemeSync />
        <Suspense>
          <GlobalNav />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Suspense>
          <GlobalFooter />
        </Suspense>
      </body>
    </html>
  );
}
