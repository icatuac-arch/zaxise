import { Suspense } from "react";
import AgeClient from "./AgeClient";

export default function AgePage() {
  return (
    <>
      {/* SSR content for crawlers */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12" style={{ scrollMarginTop: "5rem" }}>
        <h1 className="text-3xl font-bold mb-2" style={{ color: "var(--ink)" }}>Age Calculator</h1>
        <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>
          Calculate your exact age in years, months, and days. Enter your date of birth below.
        </p>
        <div className="rounded-2xl border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <label className="block text-sm font-medium mb-2" style={{ color: "var(--ink)" }}>Date of Birth</label>
          <input type="date" className="w-full rounded-lg border px-4 py-3 text-lg" style={{ borderColor: "var(--line)", background: "var(--paper)", color: "var(--ink)" }} />
          <p className="mt-3 text-xs" style={{ color: "var(--muted)" }}>Enter your birthday and see your exact age instantly.</p>
        </div>
      </div>
      {/* Client interactive calculator */}
      <Suspense fallback={null}>
        <AgeClient />
      </Suspense>
    </>
  );
}
