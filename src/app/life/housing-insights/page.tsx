import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import HousingClient from "./HousingClient";

async function HousingSSR() {
  await connection();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  const sb = createClient(url, key);
  const { data } = await sb.from("site_settings").select("value").eq("key", "housing_insights_national").single();
  const insights = data?.value?.insights || [];
  if (!insights.length) return null;

  const picked = insights.slice(0, 5);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold mb-2" style={{ color: "var(--ink)" }}>Housing Insights</h1>
      <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>
        {insights.length} data-driven housing insights. Set your metro for local data.
      </p>
      <div className="space-y-3">
        {picked.map((ins: any, i: number) => (
          <div key={i} className="rounded-xl border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <span className="text-xs font-bold uppercase tracking-wide px-2 py-0.5 rounded-full" style={{ background: "var(--tint)", color: "var(--primary)" }}>
              {ins.type || "insight"}
            </span>
            <p className="mt-2 text-sm font-medium" style={{ color: "var(--ink)" }}>{ins.text}</p>
            {ins.source && <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>Source: {ins.source}</p>}
          </div>
        ))}
      </div>
      {insights.length > 5 && (
        <p className="mt-4 text-xs" style={{ color: "var(--muted)" }}>Showing 5 of {insights.length} insights.</p>
      )}
    </div>
  );
}

export default function HousingInsightsPage() {
  return (
    <>
      <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-8"><h1 className="text-3xl font-bold mb-4" style={{ color: "var(--ink)" }}>Housing Insights</h1><div className="animate-pulse h-24 rounded-xl" style={{ background: "var(--line)" }} /></div>}>
        <HousingSSR />
      </Suspense>
      <Suspense fallback={null}>
        <HousingClient />
      </Suspense>
    </>
  );
}
