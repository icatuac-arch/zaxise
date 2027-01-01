import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import NearMeClient from "./NearMeClient";

export const metadata = {
  title: "Near Me — Indian Businesses & Services",
  description: "Find Indian businesses, professionals, temples, groceries, and services near you.",
  alternates: { canonical: "/near-me" },
};

/** Server-side search results for ?q= (visible in SSR HTML) */
async function ServerSearchResults({ query, metro }: { query: string; metro: string }) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || !query) return null;

  const sb = createClient(url, key);
  const words = query.split(/\s+/).filter(w => w.length >= 2);
  const queryLower = query.toLowerCase();
  const cols = "id, business_name, category, city, state, phone, description";

  // Two parallel queries: exact/phrase matches + word-level matches
  const phrasePattern = `%${query}%`;
  const wordFilters = words.flatMap(w => [
    `business_name.ilike.%${w}%`,
    `category.ilike.%${w}%`,
    `description.ilike.%${w}%`,
  ]);

  let exactQ = sb.from("classifieds").select(cols).ilike("business_name", phrasePattern).is("retired_at", null).limit(10);
  let wordQ = sb.from("classifieds").select(cols).or(wordFilters.join(",")).is("retired_at", null).limit(50);
  if (metro) { exactQ = exactQ.eq("metro", metro); wordQ = wordQ.eq("metro", metro); }

  const [{ data: exactData }, { data: wordData }] = await Promise.all([exactQ, wordQ]);

  // Merge and deduplicate (exact matches first)
  const seen = new Set<string>();
  const merged: typeof exactData = [];
  for (const row of [...(exactData || []), ...(wordData || [])]) {
    if (!seen.has(row.id)) { seen.add(row.id); merged.push(row); }
  }

  // Rank: exact name (5) > phrase in name (4) > word in name (3) > word in description (2) > category-only (1)
  const data = merged.sort((a, b) => {
    function relevance(r: { business_name: string; description?: string | null }) {
      const name = r.business_name.toLowerCase();
      const desc = (r.description || "").toLowerCase();
      if (name === queryLower) return 5;
      if (name.includes(queryLower)) return 4;
      if (words.some(w => name.includes(w.toLowerCase()))) return 3;
      if (words.some(w => desc.includes(w.toLowerCase()))) return 2;
      return 1; // category-only match
    }
    return relevance(b) - relevance(a);
  }).slice(0, 12);
  if (!data?.length) {
    return (
      <div className="mx-auto max-w-[1512px] px-5 py-10 text-center">
        <p className="text-4xl mb-3">🔍</p>
        <h1 className="text-xl font-bold mb-2" style={{ color: "var(--ink)" }}>No results for &ldquo;{query}&rdquo;</h1>
        <p className="text-sm" style={{ color: "var(--muted)" }}>Try a different search term or browse categories below.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1512px] px-5 py-6">
      <h1 className="text-2xl font-bold mb-4" style={{ color: "var(--ink)" }}>
        Results for &ldquo;{query}&rdquo;
      </h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((l) => (
          <div key={l.id} className="rounded-xl border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <p className="font-semibold text-sm" style={{ color: "var(--ink)" }}>{l.business_name}</p>
            <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{l.category} · {l.city}, {l.state}</p>
            {l.phone && <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{l.phone}</p>}
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm" style={{ color: "var(--muted)" }}>
        Showing top {data.length} results. <Link href={`/near-me?q=${encodeURIComponent(query)}`} className="underline" style={{ color: "var(--primary)" }}>See all</Link>
      </p>
    </div>
  );
}

async function NearMeWithParams({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await connection();
  const params = await searchParams;
  return <NearMeClient initialQuery={params.q || ""} initialMetro={params.metro || ""} initialCategory={params.category || ""} />;
}

async function NearMeSearchSSR({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await connection();
  const params = await searchParams;
  const query = params?.q || "";
  const category = params?.category || "";
  const metro = params?.metro || "";

  if (query) return <ServerSearchResults query={query} metro={metro} />;

  // Category filter SSR
  if (category) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return null;

    const sb = createClient(url, key);
    // Map slug to DB category name
    const SLUG_MAP: Record<string, string[]> = {
      "electronics-repair": ["Electronics & Repair"],
      "food-grocery": ["Food & Grocery"],
      "kids-learning": ["Kids & Learning"],
      "health-wellness": ["Health & Wellness"],
      "health": ["Health & Wellness"],
      "money-legal": ["Money, Legal & Documents"],
      "travel-india": ["Travel & India Connect"],
      "wedding-events": ["Wedding & Events"],
      "home-daily": ["Home & Daily Life"],
      "electronics": ["Electronics & Repair"],
      "real-estate": ["Real Estate"],
      "beauty": ["Beauty & Personal"],
      "faith-community": ["Faith & Community"],
      "education": ["Education Institutes"],
    };
    const dbCats = SLUG_MAP[category];
    if (!dbCats) return null;

    // Get total count
    let countQ = sb.from("classifieds").select("id", { count: "exact", head: true }).in("category", dbCats);
    if (metro) countQ = countQ.eq("metro", metro);
    const { count: totalCount } = await countQ;

    let q = sb.from("classifieds").select("id, business_name, category, city, state, phone").in("category", dbCats).limit(12);
    if (metro) q = q.eq("metro", metro);
    const { data } = await q;
    if (!data?.length) return (
      <div className="mx-auto max-w-[1512px] px-5 py-10 text-center">
        <h1 className="text-xl font-bold mb-2" style={{ color: "var(--ink)" }}>No listings in {category.replace(/-/g, " ")}{metro ? ` (${metro})` : ""}</h1>
        <p className="text-sm" style={{ color: "var(--muted)" }}>Try browsing all categories or selecting a different metro.</p>
      </div>
    );

    const displayCat = dbCats[0];
    return (
      <div className="mx-auto max-w-[1512px] px-5 py-6">
        <h1 className="text-2xl font-bold mb-2" style={{ color: "var(--ink)" }}>{displayCat}</h1>
        <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
          {totalCount ?? data.length} listing{(totalCount ?? data.length) !== 1 ? "s" : ""}{metro ? ` in ${metro}` : " across all metros"}
          {(totalCount ?? 0) > 12 && ` · Showing first 12`}
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((l) => (
            <div key={l.id} className="rounded-xl border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
              <p className="font-semibold text-sm" style={{ color: "var(--ink)" }}>{l.business_name}</p>
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{l.category} · {l.city}, {l.state}</p>
              {l.phone && <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{l.phone}</p>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

async function NearMePageInner({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await connection();
  const params = await searchParams;
  const hasQuery = !!params?.q;
  const hasCategory = !!params?.category;

  if (hasQuery) {
    // SSR search results only — no client duplicate
    return <NearMeSearchSSR searchParams={searchParams} />;
  }
  if (hasCategory) {
    // Category: SSR content for crawlers + client component for interactivity
    return (
      <>
        <NearMeSearchSSR searchParams={searchParams} />
        <NearMeWithParams searchParams={searchParams} />
      </>
    );
  }
  // No query/category: interactive client only
  return <NearMeWithParams searchParams={searchParams} />;
}

export default function NearMePage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1512px] px-5 py-8"><p style={{ color: "var(--muted)" }}>Loading...</p></div>}>
      <NearMePageInner searchParams={searchParams} />
    </Suspense>
  );
}
