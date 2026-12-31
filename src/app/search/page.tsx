import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import SearchClient from "./SearchClient";

export const metadata = {
  title: "Search — Jayoti",
  description: "Search across deals, internships, classifieds, tools, and more on Jayoti.",
  alternates: { canonical: "/search" },
};

async function ServerSearchResults({ query }: { query: string }) {
  await connection();
  if (!query) return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  // Search search_index + internships + deals
  const sb = createClient(url, key);
  const pattern = `%${query}%`;

  // Search multiple sources in parallel
  // Get latest feed date for canonical prices
  const { data: feedDates } = await sb.from("tech_deals_feeds").select("feed_date").order("feed_date", { ascending: false }).limit(1);
  const latestFeed = feedDates?.[0]?.feed_date;

  const [indexRes, dealsRes, internRes] = await Promise.all([
    sb.from("search_index").select("title, description, url, source_type").or(`title.ilike.${pattern},description.ilike.${pattern}`).limit(5),
    latestFeed
      ? sb.from("tech_deals").select("id, product_name, brand, price_current, category").eq("feed_date", latestFeed).ilike("product_name", pattern).gt("price_current", 0).limit(3)
      : sb.from("tech_deals").select("id, product_name, brand, price_current, category").ilike("product_name", pattern).gt("price_current", 0).order("feed_date", { ascending: false }).limit(3),
    sb.from("internships").select("id, title, company, location").is("retired_at", null).or(`title.ilike.${pattern},company.ilike.${pattern}`).limit(3),
  ]);

  const results: Array<{title: string; description: string; url: string; source_type: string}> = [];

  for (const r of (indexRes.data || [])) {
    results.push({ title: r.title, description: r.description, url: r.url, source_type: r.source_type });
  }
  // Deduplicate deals: skip if product name is a substring/superset of any existing result
  const seenTitles: string[] = results.map(r => r.title.toLowerCase());
  for (const d of (dealsRes.data || [])) {
    const name = d.product_name.toLowerCase();
    const isDup = seenTitles.some(t => t.includes(name) || name.includes(t));
    if (isDup) continue;
    seenTitles.push(name);
    results.push({ title: d.product_name, description: `${d.brand || ""} · $${d.price_current} · ${d.category || ""}`, url: `/deals?search=${encodeURIComponent(d.product_name)}`, source_type: "deal" });
  }
  for (const i of (internRes.data || [])) {
    results.push({ title: `${i.title} — ${i.company}`, description: i.location, url: `/internships?q=${encodeURIComponent(i.company)}`, source_type: "internship" });
  }

  if (results.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 text-center">
        <p className="text-4xl mb-3">🔍</p>
        <h1 className="text-xl font-bold mb-2" style={{ color: "var(--ink)" }}>
          No results for &ldquo;{query}&rdquo;
        </h1>
        <p className="text-sm" style={{ color: "var(--muted)" }}>Try a different search term.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-2" style={{ color: "var(--ink)" }}>
        Results for &ldquo;{query}&rdquo;
      </h1>
      <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>{results.length} results</p>
      <div className="space-y-3">
        {results.map((r, i) => (
          <Link key={i} href={r.url || "#"} className="block rounded-xl border p-4 hover:shadow-sm transition-shadow" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <p className="font-semibold text-sm" style={{ color: "var(--ink)" }}>{r.title}</p>
            <p className="text-xs mt-1 line-clamp-2" style={{ color: "var(--muted)" }}>{r.description}</p>
            <span className="text-[10px] mt-1 inline-block px-2 py-0.5 rounded-full" style={{ background: "var(--tint)", color: "var(--primary)" }}>{r.source_type}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

async function SearchSSR({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await connection();
  const params = await searchParams;
  const query = params?.q || "";
  if (!query) return null;
  return <ServerSearchResults query={query} />;
}

async function SearchWithSSR({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await connection();
  const params = await searchParams;
  const query = params?.q || "";
  if (!query) return null;
  return <ServerSearchResults query={query} />;
}

async function SearchPageInner({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await connection();
  const params = await searchParams;
  const query = params?.q || "";

  if (query) {
    // Query present: only server-rendered results (no client duplicate)
    return <ServerSearchResults query={query} />;
  }
  // No query: interactive client search
  return <SearchClient />;
}

export default function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto px-4 py-8"><p style={{ color: "var(--muted)" }}>Searching...</p></div>}>
      <SearchPageInner searchParams={searchParams} />
    </Suspense>
  );
}
