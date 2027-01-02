"use client";

import Link from "next/link";
import { useMetro } from "@/lib/MetroContext";
import { Suspense, useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import NearMeListings from "@/components/near-me/NearMeListings";

/* ------------------------------------------------------------------ */
/*  Category definitions                                              */
/* ------------------------------------------------------------------ */

interface CategoryDef {
  icon: string;
  display: string;
  slug: string;
  /** DB category names that roll up into this card */
  dbNames: string[];
  /** Top subcategories to show as quick links */
  topSubs: string[];
}

const CATEGORIES: CategoryDef[] = [
  {
    icon: "\u{1F37D}\uFE0F",
    display: "Food & Grocery",
    slug: "food-grocery",
    dbNames: ["Food & Catering", "Food & Grocery", "Grocery", "Restaurant", "Catering"],
    topSubs: ["Grocery stores", "Restaurants", "Tiffin & catering"],
  },
  {
    icon: "\u{1F3E5}",
    display: "Health & Wellness",
    slug: "health-wellness",
    dbNames: ["Health & Wellness", "Health", "Wellness", "Medical"],
    topSubs: ["Doctors", "Dentists", "Ayurveda & yoga"],
  },
  {
    icon: "\u{1F4DA}",
    display: "Kids & Learning",
    slug: "kids-learning",
    dbNames: ["Kids & Learning", "Learning", "Tutoring", "Classes"],
    topSubs: ["Music & dance", "Language classes", "Tutoring"],
  },
  {
    icon: "\u{1F48D}",
    display: "Wedding & Events",
    slug: "wedding-events",
    dbNames: ["Wedding & Events", "Wedding", "Events", "Event Services"],
    topSubs: ["Venues", "Pandit & priests", "Photo & video"],
  },
  {
    icon: "\u2708\uFE0F",
    display: "Travel & India Connect",
    slug: "travel-india",
    dbNames: ["Travel & India Connect", "Travel", "Cargo", "Shipping"],
    topSubs: ["Travel agents", "Cargo to India", "Remittance"],
  },
  {
    icon: "\u2696\uFE0F",
    display: "Money, Legal & Documents",
    slug: "money-legal",
    dbNames: ["Money, Legal & Documents", "Legal", "Financial", "Tax", "Immigration", "Professional Services"],
    topSubs: ["Immigration attorney", "Tax & CPA", "Notary"],
  },
  {
    icon: "\u{1F3E0}",
    display: "Home & Daily Life",
    slug: "home-daily",
    dbNames: ["Home & Daily Life", "Home Services", "Cleaning", "Plumbing"],
    topSubs: ["Cleaning", "Movers", "Handyman"],
  },
  {
    icon: "\u{1F549}\uFE0F",
    display: "Faith & Community",
    slug: "faith-community",
    dbNames: ["Faith & Community", "Temple", "Religious", "Culture & Faith", "Community"],
    topSubs: ["Temples", "Gurudwaras", "Community orgs"],
  },
  {
    icon: "\u{1F3E1}",
    display: "Real Estate",
    slug: "real-estate",
    dbNames: ["Real Estate", "Housing", "Apartments"],
    topSubs: ["Realtors", "Apartments", "Mortgage"],
  },
  {
    icon: "\u{1F4BB}",
    display: "Electronics & Repair",
    slug: "electronics-repair",
    dbNames: ["Electronics & Repair", "Electronics", "Repair", "IT Services"],
    topSubs: ["Phone repair", "IT support", "Appliances"],
  },
  {
    icon: "\u{1F487}",
    display: "Beauty & Personal",
    slug: "beauty-personal",
    dbNames: ["Beauty & Personal", "Beauty", "Salon", "Spa"],
    topSubs: ["Threading & waxing", "Hair salon", "Mehndi"],
  },
  {
    icon: "\u{1F393}",
    display: "Education",
    slug: "education",
    dbNames: ["Education", "School", "College Counseling", "Test Prep"],
    topSubs: ["Test prep", "College counseling", "Preschool"],
  },
];

/* ------------------------------------------------------------------ */
/*  Intent chips                                                      */
/* ------------------------------------------------------------------ */

interface IntentChip {
  label: string;
  filters: string; // query string appended to /near-me
}

const INTENTS: IntentChip[] = [
  { label: "New to the US", filters: "?intent=new-to-us" },
  { label: "Parents Visiting", filters: "?intent=parents-visiting" },
  { label: "Wedding Planning", filters: "?intent=wedding" },
  { label: "Puja at Home", filters: "?intent=puja" },
  { label: "Documents: OCI/Passport", filters: "?intent=documents" },
  { label: "Kids' Weekend", filters: "?intent=kids-weekend" },
];

/* ------------------------------------------------------------------ */
/*  Facets response type                                              */
/* ------------------------------------------------------------------ */

interface FacetsData {
  category: Record<string, number>;
  subcategory: Record<string, number>;
  total: number;
}

/* ------------------------------------------------------------------ */
/*  Page component                                                    */
/* ------------------------------------------------------------------ */

function NearMePageInner({ initialQuery = "", initialMetro = "", initialCategory = "" }: { initialQuery?: string; initialMetro?: string; initialCategory?: string }) {
  const { metro, metroLabel, setMetro } = useMetro();
  const [facets, setFacets] = useState<FacetsData | null>(null);
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("category") || initialCategory || null;
  const urlMetro = searchParams.get("metro") || initialMetro || null;
  const urlQuery = searchParams.get("q") || initialQuery || null;

  // Sync URL metro param to MetroContext if set and different
  useEffect(() => {
    if (urlMetro && urlMetro !== metro) {
      setMetro(urlMetro);
    }
  }, [urlMetro]);

  // Find the display name for the selected category
  const selectedCatDef = selectedCategory ? CATEGORIES.find(c => c.slug === selectedCategory) : null;

  /* Fetch facets whenever metro changes — fetch all if no metro */
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const url = metro ? `/api/v1/places/facets?metro=${metro}` : `/api/v1/places/facets?metro=all`;
    fetch(url)
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled && json.data) {
          setFacets(json.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [metro]);

  /* Compute per-card counts by summing all matching DB category names */
  const cardCounts = useMemo(() => {
    if (!facets) return {};
    const result: Record<string, number> = {};
    for (const cat of CATEGORIES) {
      let count = 0;
      for (const dbName of cat.dbNames) {
        // Try exact match first, then case-insensitive
        if (facets.category[dbName]) {
          count += facets.category[dbName];
        } else {
          const match = Object.entries(facets.category).find(
            ([k]) => k.toLowerCase() === dbName.toLowerCase(),
          );
          if (match) count += match[1];
        }
      }
      result[cat.slug] = count;
    }
    return result;
  }, [facets]);

  /* Only show categories with count > 0 when metro is selected */
  const visibleCategories = metro
    ? CATEGORIES.filter((c) => (cardCounts[c.slug] ?? 0) > 0)
    : CATEGORIES;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Header — compact when category selected */}
      {!selectedCategory && (
        <h1
          className="text-[34px] font-[700]"
          style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}
        >
          {metro
            ? `Indian services in ${metroLabel}`
            : "Indian services near you"}
        </h1>
      )}
      {!selectedCategory && (
        <p
          className="mt-2 max-w-xl text-[16px]"
          style={{ color: "var(--muted)" }}
        >
          {metro
            ? `Browse ${facets?.total ?? "..."} listings across ${metroLabel}.`
            : "Select a metro area to discover Indian businesses, professionals, and community services."}
        </p>
      )}

      {/* Weekend link */}
      {!selectedCategory && (
        <Link
          href={(metro || urlMetro) ? `/weekend/${metro || urlMetro}` : "/weekend"}
          className="mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-[600] transition-shadow hover:shadow-sm"
          style={{ background: "var(--tint)", color: "var(--primary)", border: "1px solid var(--line)" }}
        >
          {(metro || urlMetro) ? `This weekend in ${metroLabel || urlMetro}` : "This weekend near you"} &rarr;
        </Link>
      )}

      {/* Search bar — always visible, sticky */}
      <div className="mt-6">
        <div
          className="flex items-center gap-3 rounded-[12px] border px-4 py-2.5"
          style={{ borderColor: "var(--line)", background: "var(--surface)", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: "var(--muted)", flexShrink: 0 }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            defaultValue={initialQuery || ""}
            placeholder="Search pandit, tiffin, tabla, grocery near Fremont&#8230;"
            className="w-full bg-transparent text-[14px] outline-none placeholder:text-[var(--muted)]"
            style={{ color: "var(--ink)" }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const val = (e.target as HTMLInputElement).value.trim();
                if (val) {
                  window.location.href = `/near-me?q=${encodeURIComponent(val)}${metro ? `&metro=${metro}` : ""}${selectedCategory ? `&category=${selectedCategory}` : ""}`;
                }
              }
            }}
          />
        </div>
      </div>

      {/* Intent chips — hidden in category view */}
      {!selectedCategory && (
      <div className="mt-5 flex gap-2.5 overflow-x-auto pb-2 scrollbar-hide">
        {INTENTS.map((chip) => (
          <Link
            key={chip.label}
            href={`/near-me${chip.filters}${metro ? `&metro=${metro}` : ""}`}
            className="flex-none rounded-full border px-4 py-2 text-[13px] font-[600] transition-colors hover:bg-[var(--tint)]"
            style={{ borderColor: "var(--line)", color: "var(--ink)", whiteSpace: "nowrap" }}
          >
            {chip.label}
          </Link>
        ))}
      </div>
      )}

      {/* Loading skeleton — only when no category selected */}
      {!selectedCategory && loading && metro && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-[14px] border p-5"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <div
                className="h-5 w-32 rounded"
                style={{ background: "var(--line)" }}
              />
              <div
                className="mt-3 h-3 w-20 rounded"
                style={{ background: "var(--line)" }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Search results — shown when ?q= is present */}
      {!selectedCategory && urlQuery && (
        <div className="mt-6">
          <NearMeListings
            heading={`Results for "${urlQuery}"`}
            subtitle={`Searching listings for "${urlQuery}"`}
            compact
            initialSearch={urlQuery}
            searchPlaceholder={`Search near ${metroLabel || "you"}\u2026`}
          />
        </div>
      )}

      {/* Category grid — hidden when a category or search is active */}
      {!selectedCategory && !urlQuery && (!loading || !metro) && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCategories.map((cat) => {
            const count = cardCounts[cat.slug] ?? 0;
            return (
              <Link
                key={cat.slug}
                href={`/near-me?category=${cat.slug}${metro ? `&metro=${metro}` : ""}`}
                className="group flex flex-col rounded-[14px] border p-5 transition-all hover:shadow-md"
                style={{ borderColor: "var(--line)", background: "var(--surface)" }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-[26px]">{cat.icon}</span>
                  <div className="min-w-0">
                    <h2
                      className="text-[16px] font-[650] leading-tight"
                      style={{ color: "var(--ink)" }}
                    >
                      {cat.display}
                    </h2>
                    {metro && count > 0 && (
                      <p
                        className="mt-0.5 text-[12px] font-[600]"
                        style={{ color: "var(--primary)" }}
                      >
                        {count} {count === 1 ? "listing" : "listings"}
                      </p>
                    )}
                  </div>
                </div>

                {/* Top subcategories */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {cat.topSubs.map((sub) => (
                    <span
                      key={sub}
                      className="rounded-full px-2.5 py-1 text-[11px] font-[550]"
                      style={{
                        background: "var(--tint)",
                        color: "var(--muted)",
                      }}
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* When category selected: show listings prominently INSTEAD of grid */}
      {selectedCategory && (
        <div className="mt-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h1 className="text-[28px] font-[700]" style={{ letterSpacing: "-1px", color: "var(--ink)" }}>
                {selectedCatDef?.icon} {selectedCatDef?.display || selectedCategory}
              </h1>
              <p className="mt-1 text-[14px]" style={{ color: "var(--muted)" }}>
                {metro ? `Listings in ${metroLabel}` : "Listings across all metros"}
              </p>
            </div>
            <Link
              href={`/near-me${metro ? `?metro=${metro}` : ""}`}
              className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-colors hover:bg-[var(--tint)]"
              style={{ borderColor: "var(--line)", color: "var(--primary)" }}
            >
              ← All categories
            </Link>
          </div>
          {/* Quick category switcher — compact pills with counts */}
          <div className="mb-5 flex flex-wrap gap-1.5">
            {CATEGORIES.filter(c => !metro || (cardCounts[c.slug] ?? 0) > 0).map(cat => {
              const isActive = cat.slug === selectedCategory;
              const count = cardCounts[cat.slug] ?? 0;
              return (
                <Link
                  key={cat.slug}
                  href={`/near-me?category=${cat.slug}${metro ? `&metro=${metro}` : ""}`}
                  className="flex-none inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-[600] transition-colors"
                  style={{
                    background: isActive ? "var(--primary)" : "var(--tint)",
                    color: isActive ? "white" : "var(--ink)",
                    border: `1px solid ${isActive ? "var(--primary)" : "var(--line)"}`,
                  }}
                >
                  {cat.icon} {cat.display}
                  {metro && count > 0 && (
                    <span
                      className="rounded-full px-1.5 py-0 text-[9px] font-[700] leading-[16px]"
                      style={{
                        background: isActive ? "rgba(255,255,255,0.25)" : "var(--line)",
                        color: isActive ? "white" : "var(--muted)",
                      }}
                    >
                      {count}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
          <NearMeListings
            category={selectedCategory}
            heading={selectedCatDef?.display || selectedCategory}
            subtitle={`Browse ${selectedCatDef?.display || selectedCategory} listings`}
            compact
            searchPlaceholder={`Search ${selectedCatDef?.display || selectedCategory} near ${metroLabel || "you"}\u2026`}
          />
        </div>
      )}

      {/* Empty state when metro selected but nothing found */}
      {!selectedCategory && metro && !loading && visibleCategories.length === 0 && (
        <div
          className="mt-8 rounded-[14px] border p-8 text-center"
          style={{ borderColor: "var(--line)" }}
        >
          <p
            className="text-[15px] font-[600]"
            style={{ color: "var(--ink)" }}
          >
            No listings in {metroLabel} yet.
          </p>
          <p
            className="mt-1 text-[13px]"
            style={{ color: "var(--muted)" }}
          >
            We&apos;re adding new businesses every week. Check back soon!
          </p>
        </div>
      )}

      {/* Events callout */}
      <div
        className="mt-10 rounded-[14px] border p-6"
        style={{ borderColor: "var(--line)", background: "var(--tint)" }}
      >
        <h2
          className="text-[22px] font-[650] mb-2"
          style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}
        >
          Coming up near you
        </h2>
        <p
          className="text-[14px] mb-4"
          style={{ color: "var(--muted)" }}
        >
          Upcoming Indian events, concerts, festivals and community gatherings.
        </p>
        <div className="flex gap-3">
          <a
            href="https://indianprograms.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full px-5 py-2.5 text-[13px] font-[650] text-white"
            style={{ background: "var(--primary)" }}
          >
            Browse events
          </a>
          <Link
            href="/classifieds"
            className="rounded-full border px-5 py-2.5 text-[13px] font-[650]"
            style={{ borderColor: "var(--line)", color: "var(--ink)" }}
          >
            All classifieds
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function NearMeClient({ initialQuery = "", initialMetro = "", initialCategory = "" }: { initialQuery?: string; initialMetro?: string; initialCategory?: string }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1512px] px-5 py-16 text-center" style={{ color: "var(--muted)" }}>Loading...</div>}>
      <NearMePageInner initialQuery={initialQuery} initialMetro={initialMetro} initialCategory={initialCategory} />
    </Suspense>
  );
}
