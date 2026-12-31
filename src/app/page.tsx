import { Metadata } from "next";
import { Suspense } from "react";
import HomePageToggle from "@/components/home/HomePageToggle";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      {/* SSR content for crawlers — visible until JS hydrates */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" suppressHydrationWarning>
        <h1 className="text-3xl sm:text-4xl font-bold mb-2" style={{ color: "var(--ink)" }}>
          Jayoti — Life. Simplified.
        </h1>
        <p className="text-lg mb-6" style={{ color: "var(--muted)" }}>
          Deals, internships, local businesses, tools, travel, and more for the Indian-American community.
        </p>
      </div>
      <Suspense fallback={null}>
        <HomePageToggle />
      </Suspense>
    </>
  );
}
