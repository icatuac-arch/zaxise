import { Suspense } from "react";
import { connection } from "next/server";
import { getAllFactsBundled } from "@/lib/facts/all-facts-loader";
import TodayClient from "./TodayClient";

function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

async function TodaySSR() {
  await connection();
  const now = new Date();
  const ptStr = now.toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" });
  const [m, d, y] = ptStr.split("/");
  const dateStr = `${y}-${m}-${d}`;

  const allFacts = getAllFactsBundled();
  const dateDisplay = new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  // Pick one fact for SSR preview
  const idx = hashString(dateStr) % allFacts.length;
  const fact = allFacts[idx];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2" style={{ color: "var(--ink)" }}>Today&apos;s Facts</h1>
      <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>{dateDisplay}</p>
      {fact && (
        <div className="rounded-2xl border p-6 mb-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <span className="text-xs font-bold uppercase tracking-wide px-2 py-1 rounded-full" style={{ background: "var(--tint)", color: "var(--primary)" }}>
            {fact.category}
          </span>
          <p className="mt-3 text-lg font-semibold" style={{ color: "var(--ink)" }}>{fact.text}</p>
          {fact.explanation && (
            <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>{fact.explanation}</p>
          )}
        </div>
      )}
      <p className="text-xs" style={{ color: "var(--muted)" }}>From the Jayoti fact library · 40,000+ verified facts</p>
    </div>
  );
}

export default function TodayPage() {
  return (
    <>
      <Suspense fallback={<div className="max-w-3xl mx-auto px-4 py-8"><h1 className="text-3xl font-bold mb-4" style={{ color: "var(--ink)" }}>Today&apos;s Facts</h1><div className="animate-pulse h-32 rounded-2xl" style={{ background: "var(--line)" }} /></div>}>
        <TodaySSR />
      </Suspense>
      <Suspense fallback={null}>
        <TodayClient />
      </Suspense>
    </>
  );
}
