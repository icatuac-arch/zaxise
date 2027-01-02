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
  const cols = "id, business_name, category, subcategory, city, state, phone, description";

  // Two parallel queries: exact/phrase matches + word-level matches
  const phrasePattern = `%${query}%`;
  const wordFilters = words.flatMap(w => [
    `business_name.ilike.%${w}%`,
    `category.ilike.%${w}%`,
    `description.ilike.%${w}%`,
  ]);

  let exactQ = sb.from("classifieds").select(cols).ilike("business_name", phrasePattern).is("retired_at", null).limit(10);
  let wordQ = sb.from("classifieds").select(cols).or(wordFilters.join(",")).is("retired_at", null).limit(100);
  // Third query: businesses with ALL query words in description (high relevance)
  let descQ = sb.from("classifieds").select(cols).ilike("description", phrasePattern).is("retired_at", null).limit(20);
  // Fourth query: if search mentions repair/electronics/phone/computer, fetch from repair subcategories directly
  const repairWords = ["repair", "electronics", "computer", "phone", "fix", "broken", "screen"];
  const hasRepairIntent = words.some(w => repairWords.includes(w.toLowerCase()));
  let repairQ = hasRepairIntent
    ? sb.from("classifieds").select(cols).in("subcategory", ["computer-repair", "phone-repair"]).is("retired_at", null).limit(20)
    : sb.from("classifieds").select(cols).is("id", null).limit(0); // no-op query
  if (metro) { exactQ = exactQ.eq("metro", metro); wordQ = wordQ.eq("metro", metro); descQ = descQ.eq("metro", metro); repairQ = repairQ.eq("metro", metro); }

  const [{ data: exactData }, { data: wordData }, { data: descData }, { data: repairData }] = await Promise.all([exactQ, wordQ, descQ, repairQ]);

  // Merge and deduplicate (exact matches first, then repair, then description, then word)
  const seen = new Set<string>();
  const merged: typeof exactData = [];
  for (const row of [...(exactData || []), ...(repairData || []), ...(descData || []), ...(wordData || [])]) {
    if (!seen.has(row.id)) { seen.add(row.id); merged.push(row); }
  }

  // Rank: exact name (7) > phrase in name (6) > subcategory match (5) > all words in name+desc (4) > word in name (3) > word in desc (2) > category-only (1)
  const repairSubs = new Set(["computer-repair", "phone-repair"]);
  const data = merged.sort((a, b) => {
    function relevance(r: { business_name: string; description?: string | null; subcategory?: string | null }) {
      const name = r.business_name.toLowerCase();
      const desc = (r.description || "").toLowerCase();
      const combined = name + " " + desc;
      if (name === queryLower) return 7;
      if (name.includes(queryLower)) return 6;
      // Repair subcategory boost for repair-intent queries
      const sub = r.subcategory ?? "";
      if (repairSubs.has(sub)) return 5;
      // All query words found in name+description = strong relevance
      if (words.length > 1 && words.every(w => combined.includes(w.toLowerCase()))) return 4;
      if (words.some(w => name.includes(w.toLowerCase()))) return 3;
      if (words.some(w => desc.includes(w.toLowerCase()))) return 2;
      return 1; // category-only match (IT firms without repair in name/desc)
    }
    const ra = relevance(a), rb = relevance(b);
    if (ra !== rb) return rb - ra;
    // Tiebreaker: repair subcategories first
    const sa = repairSubs.has(a.subcategory ?? "") ? 0 : 1;
    const sb2 = repairSubs.has(b.subcategory ?? "") ? 0 : 1;
    return sa - sb2;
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
            <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{l.category} · {l.city.includes(",") ? l.city : (l.state === "DC" && !l.city.toLowerCase().includes("washington") && !l.city.toLowerCase().includes("dc")) ? l.city : `${l.city}, ${l.state}`}</p>
            {l.phone && <a href={`tel:${l.phone}`} className="text-xs mt-1 block" style={{ color: "var(--primary)" }}>{l.phone}</a>}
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

/** Lightweight SSR heading for category pages — count only, no cards (search+cards in client) */
async function CategorySSRHeading({ category, metro }: { category: string; metro: string }) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  const sb = createClient(url, key);
  const SLUG_MAP: Record<string, string> = {
    "electronics-repair": "Electronics & Repair", "food-grocery": "Food & Grocery",
    "kids-learning": "Kids & Learning", "health-wellness": "Health & Wellness",
    "money-legal": "Money, Legal & Documents", "travel-india": "Travel & India Connect",
    "wedding-events": "Wedding & Events", "home-daily": "Home & Daily Life",
    "electronics": "Electronics & Repair", "real-estate": "Real Estate",
    "beauty": "Beauty & Personal", "faith-community": "Faith & Community",
    "education": "Education Institutes",
    "Electronics & Repair": "Electronics & Repair", "Food & Grocery": "Food & Grocery",
    "Kids & Learning": "Kids & Learning", "Health & Wellness": "Health & Wellness",
  };
  const dbCat = SLUG_MAP[category];
  if (!dbCat) return null;

  let countQ = sb.from("classifieds").select("id", { count: "exact", head: true }).eq("category", dbCat).is("retired_at", null);
  if (metro) countQ = countQ.eq("metro", metro);
  const { count } = await countQ;

  return (
    <div className="mx-auto max-w-[1512px] px-5 pt-6">
      <div className="text-sm" style={{ color: "var(--muted)" }}>
        {(count ?? 0)} {(count ?? 0) !== 1 ? "listings" : "listing"} in {dbCat}{metro ? ` · ${metro}` : " across all metros"}
      </div>
    </div>
  );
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
    // Map slug AND display-name to DB category name + canonical slug
    const SLUG_MAP: Record<string, { dbNames: string[]; slug: string }> = {
      "electronics-repair": { dbNames: ["Electronics & Repair"], slug: "electronics-repair" },
      "food-grocery": { dbNames: ["Food & Grocery"], slug: "food-grocery" },
      "kids-learning": { dbNames: ["Kids & Learning"], slug: "kids-learning" },
      "health-wellness": { dbNames: ["Health & Wellness"], slug: "health-wellness" },
      "health": { dbNames: ["Health & Wellness"], slug: "health-wellness" },
      "money-legal": { dbNames: ["Money, Legal & Documents"], slug: "money-legal" },
      "travel-india": { dbNames: ["Travel & India Connect"], slug: "travel-india" },
      "wedding-events": { dbNames: ["Wedding & Events"], slug: "wedding-events" },
      "home-daily": { dbNames: ["Home & Daily Life"], slug: "home-daily" },
      "electronics": { dbNames: ["Electronics & Repair"], slug: "electronics-repair" },
      "real-estate": { dbNames: ["Real Estate"], slug: "real-estate" },
      "beauty": { dbNames: ["Beauty & Personal"], slug: "beauty" },
      "faith-community": { dbNames: ["Faith & Community"], slug: "faith-community" },
      "education": { dbNames: ["Education Institutes"], slug: "education" },
      // Display-name aliases (URL-encoded spaces/special chars)
      "Electronics & Repair": { dbNames: ["Electronics & Repair"], slug: "electronics-repair" },
      "Food & Grocery": { dbNames: ["Food & Grocery"], slug: "food-grocery" },
      "Kids & Learning": { dbNames: ["Kids & Learning"], slug: "kids-learning" },
      "Health & Wellness": { dbNames: ["Health & Wellness"], slug: "health-wellness" },
      "Money, Legal & Documents": { dbNames: ["Money, Legal & Documents"], slug: "money-legal" },
      "Travel & India Connect": { dbNames: ["Travel & India Connect"], slug: "travel-india" },
      "Wedding & Events": { dbNames: ["Wedding & Events"], slug: "wedding-events" },
      "Home & Daily Life": { dbNames: ["Home & Daily Life"], slug: "home-daily" },
      "Real Estate": { dbNames: ["Real Estate"], slug: "real-estate" },
      "Beauty & Personal": { dbNames: ["Beauty & Personal"], slug: "beauty" },
      "Faith & Community": { dbNames: ["Faith & Community"], slug: "faith-community" },
      "Education Institutes": { dbNames: ["Education Institutes"], slug: "education" },
    };
    const mapping = SLUG_MAP[category];
    if (!mapping) {
      // Bogus category — show empty state
      return (
        <div className="mx-auto max-w-[1512px] px-5 py-10 text-center">
          <p className="text-lg font-bold mb-2" style={{ color: "var(--ink)" }}>No category &ldquo;{category}&rdquo; found</p>
          <p className="text-sm" style={{ color: "var(--muted)" }}>Try browsing all categories on the <Link href="/near-me">Near Me</Link> page.</p>
        </div>
      );
    }
    const { dbNames: dbCats, slug: canonicalSlug } = mapping;

    // Get total count
    let countQ = sb.from("classifieds").select("id", { count: "exact", head: true }).in("category", dbCats).is("retired_at", null);
    if (metro) countQ = countQ.eq("metro", metro);
    const { count: totalCount } = await countQ;

    const isElectronics = dbCats.includes("Electronics & Repair");
    const cols = "id, business_name, category, subcategory, city, state, phone";
    type Row = { id: string; business_name: string; category: string; subcategory: string | null; city: string; state: string; phone: string | null };
    let data: Row[] | null = null;
    if (isElectronics) {
      // Two queries: repair subcategories first, then fill with others
      let repairQ = sb.from("classifieds").select(cols).in("category", dbCats).in("subcategory", ["computer-repair", "phone-repair"]).is("retired_at", null).not("phone", "is", null).limit(12);
      let otherQ = sb.from("classifieds").select(cols).in("category", dbCats).not("subcategory", "in", '("computer-repair","phone-repair")').is("retired_at", null).not("phone", "is", null).limit(12);
      if (metro) { repairQ = repairQ.eq("metro", metro); otherQ = otherQ.eq("metro", metro); }
      const [{ data: repairData }, { data: otherData }] = await Promise.all([repairQ, otherQ]);
      const seen = new Set<string>();
      const merged: Row[] = [];
      for (const row of [...(repairData || []), ...(otherData || [])]) {
        if (!seen.has(row.id)) { seen.add(row.id); merged.push(row as Row); }
      }
      data = merged.slice(0, 12);
    } else {
      let q = sb.from("classifieds").select(cols).in("category", dbCats).is("retired_at", null).not("phone", "is", null).limit(12);
      if (metro) q = q.eq("metro", metro);
      const result = await q;
      data = (result.data as Row[] | null);
    }
    if (!data?.length) return (
      <div className="mx-auto max-w-[1512px] px-5 py-10 text-center">
        <p className="text-lg font-bold mb-2" style={{ color: "var(--ink)" }}>No listings in {dbCats[0]}{metro ? ` (${metro})` : ""}</p>
        <p className="text-sm" style={{ color: "var(--muted)" }}>Try browsing all categories or selecting a different metro.</p>
      </div>
    );

    const displayCat = dbCats[0];
    const count = totalCount ?? data.length;
    return (
      <div className="mx-auto max-w-[1512px] px-5 py-6">
        {/* SSR heading — use div not H1 since NearMeClient renders the H1 */}
        <div className="text-2xl font-bold mb-2" style={{ color: "var(--ink)" }}>{displayCat}</div>
        <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
          {count} {count !== 1 ? "listings" : "listing"}{metro ? ` in ${metro}` : " across all metros"}
          {count > 12 && " · Showing first 12"}
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((l) => (
            <div key={l.id} className="rounded-xl border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
              <p className="font-semibold text-sm" style={{ color: "var(--ink)" }}>{l.business_name}</p>
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{l.category} · {l.city.includes(",") ? l.city : (l.state === "DC" && !l.city.toLowerCase().includes("washington") && !l.city.toLowerCase().includes("dc")) ? l.city : `${l.city}, ${l.state}`}</p>
              {l.phone && <a href={`tel:${l.phone}`} className="text-xs mt-1 block" style={{ color: "var(--primary)" }}>{l.phone}</a>}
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
    // Category: SSR heading for crawlers, NearMeClient for interactive search+listings
    // SSR listing cards in <noscript> for crawlers (hidden when JS runs, search stays above fold on phone)
    return (
      <>
        <CategorySSRHeading category={params.category} metro={params.metro || ""} />
        <NearMeWithParams searchParams={searchParams} />
        <noscript>
          <NearMeSearchSSR searchParams={searchParams} />
        </noscript>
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
