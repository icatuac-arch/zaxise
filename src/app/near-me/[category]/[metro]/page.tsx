import { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ArrowLeft, ShieldCheck } from "lucide-react";
import { METROS, getMetroBySlug } from "@/data/classifieds";
import SEOListingCards from "./SEOListingCards";

/** Category slug → DB category name mapping */
const CATEGORY_MAP: Record<string, { name: string; dbNames: string[] }> = {
  "food-grocery": { name: "Food & Grocery", dbNames: ["Food & Grocery"] },
  "kids-learning": { name: "Kids & Learning", dbNames: ["Kids & Learning"] },
  "health-wellness": { name: "Health & Wellness", dbNames: ["Health & Wellness"] },
  "money-legal": { name: "Money, Legal & Documents", dbNames: ["Money, Legal & Documents"] },
  "travel-india": { name: "Travel & India Connect", dbNames: ["Travel & India Connect"] },
  "wedding-events": { name: "Wedding & Events", dbNames: ["Wedding & Events"] },
  "home-daily": { name: "Home & Daily Life", dbNames: ["Home & Daily Life"] },
  "electronics-repair": { name: "Electronics & Repair", dbNames: ["Electronics & Repair"] },
  "real-estate": { name: "Real Estate", dbNames: ["Real Estate"] },
  "beauty": { name: "Beauty & Personal", dbNames: ["Beauty & Personal"] },
  "faith-community": { name: "Faith & Community", dbNames: ["Faith & Community"] },
  "education": { name: "Education Institutes", dbNames: ["Education Institutes"] },
};

export function generateStaticParams() {
  const params: { category: string; metro: string }[] = [];
  for (const cat of Object.keys(CATEGORY_MAP)) {
    for (const m of METROS) {
      params.push({ category: cat, metro: m.slug });
    }
  }
  return params;
}

export async function generateMetadata({ params }: { params: Promise<{ category: string; metro: string }> }): Promise<Metadata> {
  const { category, metro: metroSlug } = await params;
  const cat = CATEGORY_MAP[category];
  const metro = getMetroBySlug(metroSlug);
  if (!cat || !metro) return { title: "Not Found" };
  return {
    title: `${cat.name} in ${metro.name} — Jayoti`,
    description: `Find verified ${cat.name.toLowerCase()} businesses in ${metro.name}. Browse listings, read details, and connect directly.`,
    alternates: { canonical: `/near-me/${category}/${metroSlug}` },
  };
}

/** Map URL metro slugs to DB metro values where they differ */
const METRO_DB_ALIASES: Record<string, string> = {
  "los-angeles": "la",
  "new-jersey": "new-jersey",
  "south-florida": "south-florida",
  "washington-dc": "dc",
};

function getDbMetro(urlSlug: string): string {
  return METRO_DB_ALIASES[urlSlug] || urlSlug;
}

async function CategoryMetroContent({ category, metroSlug }: { category: string; metroSlug: string }) {
  await connection();

  const cat = CATEGORY_MAP[category];
  const metro = getMetroBySlug(metroSlug);
  if (!cat || !metro) notFound();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  const sb = createClient(url, key);
  const dbMetro = getDbMetro(metroSlug);

  // Get count for this category x metro
  const { count, error } = await sb
    .from("classifieds")
    .select("id", { count: "exact", head: true })
    .eq("metro", dbMetro)
    .in("category", cat.dbNames)
    .is("retired_at", null);

  // If no listings, show empty state with weekend link (not 404)
  if (!count || count === 0) {
    return (
      <div className="min-h-screen" style={{ background: "var(--paper)" }}>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs mb-6" style={{ color: "var(--muted)" }}>
            <Link href="/near-me" className="hover:underline">Near Me</Link>
            <ChevronRight className="h-3 w-3" />
            <span style={{ color: "var(--ink)" }}>{cat.name}</span>
          </nav>
          <h1 className="text-3xl font-extrabold" style={{ color: "var(--ink)" }}>
            {cat.name} in {metro.name}
          </h1>
          <p className="mt-4 text-sm" style={{ color: "var(--muted)" }}>
            No listings in this category for {metro.name} yet. Check back soon!
          </p>
          <div className="mt-6 flex gap-3">
            <Link href={`/weekend/${metroSlug}`} className="rounded-full px-5 py-2.5 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>
              This weekend in {metro.name}
            </Link>
            <Link href="/near-me" className="rounded-full border px-5 py-2.5 text-sm font-semibold" style={{ borderColor: "var(--line)", color: "var(--ink)" }}>
              Browse all categories
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Get sample listings for SSR (first 10)
  const { data: listings } = await sb
    .from("classifieds")
    .select("id, business_name, category, subcategory, city, state, phone, website, description, verified, last_verified_at, image_url, logo_url")
    .eq("metro", dbMetro)
    .in("category", cat.dbNames)
    .is("retired_at", null)
    .order("verified", { ascending: false })
    .order("business_name")
    .limit(10);

  // Get other metros with this category for cross-linking
  const { data: otherMetros } = await sb
    .from("classifieds")
    .select("metro")
    .in("category", cat.dbNames)
    .is("retired_at", null)
    .neq("metro", dbMetro);

  const linkedMetros = [...new Set((otherMetros || []).map(r => r.metro))]
    .map(slug => {
      const m = getMetroBySlug(slug);
      return m ? { slug, name: m.name } : null;
    })
    .filter(Boolean)
    .slice(0, 12) as { slug: string; name: string }[];

  return (
    <div className="min-h-screen" style={{ background: "var(--paper)" }}>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs mb-6" style={{ color: "var(--muted)" }}>
          <Link href="/near-me" className="hover:underline">Near Me</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href={`/near-me?category=${category}`} className="hover:underline">{cat.name}</Link>
          <ChevronRight className="h-3 w-3" />
          <span style={{ color: "var(--ink)" }}>{metro.name}</span>
        </nav>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold" style={{ color: "var(--ink)" }}>
            {cat.name} in {metro.name}
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
            {count} verified {count === 1 ? "business" : "businesses"} · Updated daily
          </p>
        </div>

        {/* Interactive listing cards with bookmark + Call buttons */}
        <SEOListingCards listings={(listings || []).map(l => ({
          ...l,
          description: l.description?.replace(/, DC\./g, ".").replace(/, DC$/g, "") ?? null,
        }))} />

        {count > 10 && (
          <div className="text-center mb-8">
            <Link
              href={`/near-me?category=${category}`}
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              style={{ background: "var(--primary)", color: "white" }}
            >
              View all {count} listings <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Cross-links to other metros */}
        {linkedMetros.length > 0 && (
          <div className="mt-10 pt-6" style={{ borderTop: "1px solid var(--line)" }}>
            <h3 className="text-sm font-bold mb-3" style={{ color: "var(--ink)" }}>
              {cat.name} in other cities
            </h3>
            <div className="flex flex-wrap gap-2">
              {linkedMetros.map((m) => (
                <Link
                  key={m.slug}
                  href={`/near-me/${category}/${m.slug}`}
                  className="rounded-full px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-80"
                  style={{ background: "var(--tint)", color: "var(--primary)" }}
                >
                  {m.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Weekend + Back links */}
        <div className="mt-8 flex items-center gap-4">
          <Link href="/near-me" className="inline-flex items-center gap-1 text-sm font-medium" style={{ color: "var(--primary)" }}>
            <ArrowLeft className="h-4 w-4" /> All categories
          </Link>
          <Link
            href={`/weekend/${metroSlug}`}
            className="inline-flex items-center gap-1 text-sm font-medium rounded-full px-3 py-1.5"
            style={{ background: "var(--tint)", color: "var(--primary)", border: "1px solid var(--line)" }}
          >
            This weekend &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}

export default async function CategoryMetroPage({ params }: { params: Promise<{ category: string; metro: string }> }) {
  const { category, metro } = await params;

  // Validate params before Suspense
  if (!CATEGORY_MAP[category] || !getMetroBySlug(metro)) {
    notFound();
  }

  return (
    <Suspense fallback={
      <div className="min-h-screen" style={{ background: "var(--paper)" }}>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="text-3xl font-extrabold" style={{ color: "var(--ink)" }}>
            {CATEGORY_MAP[category]?.name} in {getMetroBySlug(metro)?.name}
          </div>
          <div className="mt-4 animate-pulse h-24 rounded-xl" style={{ background: "var(--line)" }} />
        </div>
      </div>
    }>
      <CategoryMetroContent category={category} metroSlug={metro} />
    </Suspense>
  );
}
