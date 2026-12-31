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
  const pattern = `%${query}%`;
  let q = sb.from("classifieds").select("id, business_name, category, city, state, phone").ilike("business_name", pattern).limit(12);
  if (metro) q = q.eq("metro", metro);
  const { data } = await q;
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
  const metro = params?.metro || "";
  if (!query) return null;
  return <ServerSearchResults query={query} metro={metro} />;
}

export default function NearMePage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  return (
    <>
      <Suspense fallback={<div className="mx-auto max-w-[1512px] px-5 py-8"><p style={{ color: "var(--muted)" }}>Searching...</p></div>}>
        <NearMeSearchSSR searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<div className="mx-auto max-w-[1512px] px-5 py-16 text-center" style={{ color: "var(--muted)" }}>Loading...</div>}>
        <NearMeWithParams searchParams={searchParams} />
      </Suspense>
    </>
  );
}
