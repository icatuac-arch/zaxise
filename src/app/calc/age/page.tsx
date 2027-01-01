import { Suspense } from "react";
import type { Metadata } from "next";
import AgeClient from "./AgeClient";

export const metadata: Metadata = {
  title: "Age Calculator — Jayoti",
  description: "Calculate your exact age in years, months, and days. Free, fast, and mobile-friendly.",
  alternates: { canonical: "/calc/age" },
};

export default function AgePage() {
  return (
    <Suspense fallback={
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold mb-2" style={{ color: "var(--ink)" }}>Age Calculator</h1>
        <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>
          Calculate your exact age in years, months, and days. Enter your date of birth below.
        </p>
      </div>
    }>
      <AgeClient />
    </Suspense>
  );
}
