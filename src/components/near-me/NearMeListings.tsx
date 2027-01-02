"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { useMetro } from "@/lib/MetroContext";
import { stripPipelineTags } from "@/data/classifieds";
const PIN_KEY = "jayoti-pinboard";
function checkPinned(id: string): boolean {
  if (typeof window === "undefined") return false;
  try { return JSON.parse(localStorage.getItem(PIN_KEY) || "[]").some((b: any) => b.id === id); } catch { return false; }
}
function togglePin(biz: any): boolean {
  const items = typeof window !== "undefined" ? JSON.parse(localStorage.getItem(PIN_KEY) || "[]") : [];
  const exists = items.find((b: any) => b.id === biz.id);
  if (exists) { const updated = items.filter((b: any) => b.id !== biz.id); localStorage.setItem(PIN_KEY, JSON.stringify(updated)); return false; }
  items.push({ ...biz, pinnedAt: new Date().toISOString() }); localStorage.setItem(PIN_KEY, JSON.stringify(items)); return true;
}
import Link from "next/link";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Place {
  id: string;
  business_name: string;
  category: string;
  subcategory: string | null;
  metro: string;
  city: string;
  state: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  description: string | null;
  services_offered: string[] | null;
  languages_spoken: string[] | null;
  image_url: string | null;
  logo_url: string | null;
  verified: boolean | null;
  last_verified_at: string | null;
}

/** Category-to-color map for placeholder icons */
const CATEGORY_COLORS: Record<string, string> = {
  Professional: "#4f46e5",
  "Food & Grocery": "#ea580c",
  "Food & Catering": "#ea580c",
  "Health & Wellness": "#059669",
  "Beauty & Personal": "#d946ef",
  "Culture & Faith": "#b45309",
  "Religious & Community": "#b45309",
  Learning: "#0284c7",
  "Lessons / Tuitions": "#0284c7",
  "Travel & Money": "#7c3aed",
  "Travel & Accommodation": "#7c3aed",
  "Home & Business Needs": "#0d9488",
  Community: "#2563eb",
  Shopping: "#e11d48",
  "Financial & Legal": "#1d4ed8",
  "Real Estate": "#65a30d",
  "Electronics & Repair": "#6366f1",
  Events: "#c026d3",
  "Wedding & Events": "#c026d3",
};

function getCategoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? "var(--primary)";
}

/** Convert a slug like "tax-preparation" to "Tax Preparation" */
function humanizeSlug(slug: string): string {
  return slug
    .split(/[-_]/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** Format a date string as "Mon YYYY" */
function formatVerifiedDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

/** Score a listing for "Start here" shelf — higher = more complete */
function completenessScore(p: Place): number {
  let score = 0;
  if (p.image_url || p.logo_url) score += 3;
  if (p.phone) score += 2;
  if (p.verified) score += 2;
  if (p.website) score += 1;
  if (p.description) score += 1;
  if (p.languages_spoken && p.languages_spoken.length > 0) score += 1;
  return score;
}

interface ApiResponse {
  data: Place[];
  meta: {
    nextCursor: string | null;
    total: number | null;
    metro: string;
  };
  error: null | { message: string };
}

interface NearMeListingsProps {
  /** Category slug to filter on (e.g. "professional", "food-grocery") */
  category?: string | null;
  /** Optional search query placeholder text */
  searchPlaceholder?: string;
  /** If set, only show listings whose subcategory matches */
  subcategoryHint?: string;
  /** Page heading */
  heading: string;
  /** Page subtitle */
  subtitle: string;
  /** Back link label override */
  backLabel?: string;
  /** If true, skip heading/back/padding (used when embedded in another page) */
  compact?: boolean;
  /** Initial search query from URL param */
  initialSearch?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const PAGE_SIZE = 12;

export default function NearMeListings({
  category,
  searchPlaceholder = "Search pandit, tiffin, tabla, grocery near Fremont\u2026",
  subcategoryHint,
  heading,
  subtitle,
  backLabel = "Near Me",
  compact = false,
  initialSearch = "",
}: NearMeListingsProps) {
  const { metro, metroLabel } = useMetro();
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(!!(metro || category));
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(initialSearch);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState<number | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  const fetchPlaces = useCallback(
    async (q: string, append = false, nextCursor?: string | null) => {
      if (!metro && !category) return;
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
        if (metro) params.set("metro", metro);
        if (category) params.set("category", category);
        if (q) params.set("q", q);
        if (append && nextCursor) params.set("cursor", nextCursor);

        const res = await fetch(`/api/v1/places?${params}`);
        const json: ApiResponse = await res.json();

        if (!res.ok || json.error) {
          setError(json.error?.message ?? "Failed to load listings");
          return;
        }

        let results = json.data;
        // Client-side subcategory filter when needed
        if (subcategoryHint) {
          results = results.filter(
            (p) =>
              p.subcategory?.toLowerCase().includes(subcategoryHint.toLowerCase()) ||
              p.business_name.toLowerCase().includes(subcategoryHint.toLowerCase()) ||
              p.description?.toLowerCase().includes(subcategoryHint.toLowerCase())
          );
        }

        setPlaces((prev) => (append ? [...prev, ...results] : results));
        setCursor(json.meta.nextCursor);
        setHasMore(!!json.meta.nextCursor);
        setTotal(json.meta.total);
      } catch {
        setError("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [metro, category, subcategoryHint]
  );

  // Fetch on metro or category change (preserve initialSearch on first load)
  const initialLoadRef = useRef(true);
  useEffect(() => {
    if (metro || category) {
      setPlaces([]);
      setCursor(null);
      if (initialLoadRef.current && initialSearch) {
        initialLoadRef.current = false;
        fetchPlaces(initialSearch);
      } else {
        setSearch("");
        fetchPlaces("");
      }
    }
  }, [metro, category]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced search
  useEffect(() => {
    if (!metro) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPlaces([]);
      setCursor(null);
      fetchPlaces(search);
    }, 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Compute "Start here" shelf — top 6 most complete listings */
  const startHereItems = useMemo(() => {
    if (places.length === 0 || search) return [];
    return [...places]
      .sort((a, b) => completenessScore(b) - completenessScore(a))
      .filter((p) => completenessScore(p) >= 4)
      .slice(0, 6);
  }, [places, search]);

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className={compact ? "" : "mx-auto max-w-5xl px-4 py-10 sm:px-6"}>
      {!compact && (
        <>
          {/* Back link */}
          <Link
            href="/near-me"
            className="inline-block text-[13px] font-[600] mb-4"
            style={{ color: "var(--primary)" }}
          >
            &larr; {backLabel}
          </Link>

          {/* Heading */}
          <h1
            className="text-[34px] font-[700]"
            style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}
          >
            {heading}
          </h1>
          <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
            {metro ? `${subtitle} in ${metroLabel}.` : subtitle}
          </p>
        </>
      )}

      {/* No metro selected — only show when no category either */}
      {!metro && !category && (
        <div
          className="mt-8 rounded-[18px] border p-8 text-center"
          style={{ borderColor: "var(--line)", background: "var(--surface)" }}
        >
          <p className="text-[18px] font-[650] mb-2" style={{ color: "var(--ink)" }}>
            Select your metro
          </p>
          <p className="text-[14px] mb-4" style={{ color: "var(--muted)" }}>
            Choose a metro area from the top of the page to see local businesses.
          </p>
          <Link
            href="/classifieds"
            className="inline-block rounded-full px-6 py-2.5 text-[13px] font-[650] text-white"
            style={{ background: "var(--primary)" }}
          >
            Browse all classifieds
          </Link>
        </div>
      )}

      {/* Search + listings */}
      {(metro || category) && (
        <>
          {/* Sticky search bar — always visible */}
          <div
            className="sticky top-0 z-20 -mx-4 px-4 pb-3 pt-3 sm:-mx-6 sm:px-6"
            style={{ background: "var(--paper)" }}
          >
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-[12px] border px-4 py-2.5 pl-10 text-[14px] outline-none transition-colors focus:ring-2"
                style={{
                  borderColor: "var(--line)",
                  background: "var(--surface)",
                  color: "var(--ink)",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                }}
              />
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--muted)"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5"
                  style={{ color: "var(--muted)" }}
                  aria-label="Clear search"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Count line */}
          {total !== null && !loading && (
            <p className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>
              {places.length} of {total} listings
              {search ? ` matching \u201c${search}\u201d` : ""}
            </p>
          )}

          {/* Error */}
          {error && (
            <div
              className="mt-4 rounded-[14px] border p-4 text-[14px]"
              style={{ borderColor: "#ef4444", color: "#ef4444", background: "var(--surface)" }}
            >
              {error}
            </div>
          )}

          {/* Loading skeleton */}
          {loading && places.length === 0 && (
            <div className="mt-6 space-y-3">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="flex gap-3 rounded-[12px] border p-4 animate-pulse"
                  style={{ borderColor: "var(--line)", background: "var(--surface)" }}
                >
                  <div className="h-12 w-12 shrink-0 rounded-[10px]" style={{ background: "var(--line)" }} />
                  <div className="flex-1">
                    <div className="h-4 w-40 rounded" style={{ background: "var(--line)" }} />
                    <div className="mt-2 h-3 w-28 rounded" style={{ background: "var(--line)" }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* "Start here" shelf — only when not searching and we have good listings */}
          {startHereItems.length >= 3 && (
            <div className="mt-5">
              <h3 className="text-[13px] font-[650] uppercase tracking-wide mb-3" style={{ color: "var(--muted)" }}>
                Start here
              </h3>
              <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide">
                {startHereItems.map((p) => (
                  <StartHereCard key={p.id} place={p} />
                ))}
              </div>
            </div>
          )}

          {/* Listings */}
          {places.length > 0 && (
            <div className="mt-5 space-y-2">
              {places.map((place) => (
                <PlaceCard key={place.id} place={place} />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && places.length === 0 && !error && (
            <div
              className="mt-8 rounded-[18px] border p-8 text-center"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <p className="text-[16px] font-[600]" style={{ color: "var(--ink)" }}>
                No listings found
              </p>
              <p className="mt-1 text-[14px]" style={{ color: "var(--muted)" }}>
                {search
                  ? `No results for \u201c${search}\u201d in ${metroLabel}. Try a different search.`
                  : metro ? `We don\u2019t have listings in this category for ${metroLabel} yet.` : "No listings found in this category."}
              </p>
              <Link
                href="/classifieds"
                className="mt-4 inline-block rounded-full px-5 py-2 text-[13px] font-[600] text-white"
                style={{ background: "var(--primary)" }}
              >
                Browse all classifieds
              </Link>
            </div>
          )}

          {/* Load more */}
          {hasMore && !loading && (
            <div className="mt-6 text-center">
              <button
                onClick={() => fetchPlaces(search, true, cursor)}
                className="rounded-full border px-6 py-2.5 text-[13px] font-[650] transition-all hover:shadow-sm"
                style={{ borderColor: "var(--line)", color: "var(--ink)", background: "var(--surface)" }}
              >
                Load more listings
              </button>
            </div>
          )}

          {loading && places.length > 0 && (
            <p className="mt-4 text-center text-[13px]" style={{ color: "var(--muted)" }}>
              Loading...
            </p>
          )}
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  "Start here" mini card for horizontal shelf                       */
/* ------------------------------------------------------------------ */

function StartHereCard({ place }: { place: Place }) {
  const [pinned, setPinned] = useState(false);
  useEffect(() => { setPinned(checkPinned(place.id)); }, [place.id]);

  const handlePin = () => {
    const result = togglePin({
      id: place.id, business_name: place.business_name, category: place.category,
      city: place.city, state: place.state, phone: place.phone, website: place.website,
      description: place.description, languages_spoken: place.languages_spoken,
      price_range: null, verified: place.verified ?? false, image_url: place.image_url, logo_url: place.logo_url,
    });
    setPinned(result);
  };

  const imageUrl = place.image_url || place.logo_url;
  const catColor = getCategoryColor(place.category);

  return (
    <div
      className="flex-none w-[160px] rounded-[12px] border p-3 transition-all hover:shadow-md"
      style={{ borderColor: "var(--line)", background: "var(--surface)" }}
    >
      {/* Photo or initial */}
      <div className="relative mb-2">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={place.business_name}
            className="h-20 w-full rounded-[8px] object-cover"
            style={{ border: "1px solid var(--line)" }}
          />
        ) : (
          <div
            className="flex h-20 w-full items-center justify-center rounded-[8px] text-[28px] font-[700] text-white"
            style={{ background: catColor }}
          >
            {place.business_name.charAt(0).toUpperCase()}
          </div>
        )}
        {/* Bookmark overlay */}
        <button
          onClick={handlePin}
          className="absolute top-0 right-0 flex items-center justify-center w-10 h-10 rounded-full"
          style={{ background: pinned ? "var(--primary)" : "rgba(255,255,255,0.85)", color: pinned ? "white" : "var(--muted)" }}
          aria-label={pinned ? "Remove from Pinboard" : "Save to Pinboard"}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill={pinned ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
          </svg>
        </button>
      </div>
      <p className="text-[13px] font-[650] leading-tight line-clamp-2" style={{ color: "var(--ink)" }}>
        {place.business_name}
      </p>
      <p className="mt-0.5 text-[11px] line-clamp-1" style={{ color: "var(--muted)" }}>
        {place.city}{place.subcategory ? ` \u00b7 ${humanizeSlug(place.subcategory)}` : ""}
      </p>
      {place.verified && (
        <span
          className="mt-1 inline-flex items-center gap-0.5 text-[10px] font-[600]"
          style={{ color: "#059669" }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Verified
        </span>
      )}
      {place.phone && (
        <a
          href={`tel:${place.phone}`}
          className="mt-2 flex items-center justify-center gap-1.5 rounded-[8px] text-[12px] font-[650] text-white"
          style={{ background: "var(--primary)", minHeight: "40px" }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          Call
        </a>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Place Card — rich layout with photo left, info right, call button */
/* ------------------------------------------------------------------ */

function PlaceCard({ place }: { place: Place }) {
  const [pinned, setPinned] = useState(false);
  useEffect(() => { setPinned(checkPinned(place.id)); }, [place.id]);

  const handlePin = () => {
    const result = togglePin({
      id: place.id,
      business_name: place.business_name,
      category: place.category,
      city: place.city,
      state: place.state,
      phone: place.phone,
      website: place.website,
      description: place.description,
      languages_spoken: place.languages_spoken,
      price_range: null,
      verified: place.verified ?? false,
      image_url: place.image_url,
      logo_url: place.logo_url,
    });
    setPinned(result);
  };

  const languages =
    place.languages_spoken && place.languages_spoken.length > 0
      ? place.languages_spoken
      : null;
  const catColor = getCategoryColor(place.category);
  const imageUrl = place.image_url || place.logo_url;
  const locationParts = (() => {
    const city = place.city || "";
    const state = place.state || "";
    if (city.includes(",")) return city;
    if (state === "DC" && !city.toLowerCase().includes("washington") && !city.toLowerCase().includes("dc")) return city;
    return [city, state].filter(Boolean).join(", ");
  })();

  return (
    <div
      className="rounded-[12px] border px-4 py-3 transition-all hover:shadow-md"
      style={{ borderColor: "var(--line)", background: "var(--surface)" }}
    >
      <div className="flex items-start gap-3">
        {/* Image / placeholder */}
        <div className="shrink-0">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={place.business_name}
              className="h-12 w-12 rounded-[10px] object-cover"
              style={{ border: "1px solid var(--line)" }}
            />
          ) : (
            <div
              className="flex h-12 w-12 items-center justify-center rounded-[10px] text-[20px] font-[700] text-white"
              style={{ background: catColor }}
              aria-hidden="true"
            >
              {place.business_name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          {/* Title + badges row */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-[650] leading-tight" style={{ color: "var(--ink)" }}>
                {place.business_name}
              </h3>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px]" style={{ color: "var(--muted)" }}>
                {place.subcategory && (
                  <span>{humanizeSlug(place.subcategory)}</span>
                )}
                {locationParts && (
                  <span>{place.subcategory ? `\u00b7 ${locationParts}` : locationParts}</span>
                )}
              </div>
            </div>

            {/* Pin + Call buttons */}
            <div className="shrink-0 flex items-center gap-1.5">
              <button
                onClick={handlePin}
                className="flex items-center justify-center w-10 h-10 rounded-full transition-colors"
                style={{ background: pinned ? "var(--primary)" : "var(--tint)", color: pinned ? "white" : "var(--muted)" }}
                title={pinned ? "Remove from Pinboard" : "Save to Pinboard"}
                aria-label={pinned ? "Remove from Pinboard" : "Save to Pinboard"}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill={pinned ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                </svg>
              </button>
              {place.phone && (
                <a
                  href={`tel:${place.phone}`}
                  className="flex items-center gap-1.5 rounded-full px-3.5 text-[13px] font-[650] text-white transition-shadow hover:shadow-md"
                  style={{ background: "var(--primary)", minHeight: "40px" }}
                  title={`Call ${place.phone}`}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  Call
                </a>
              )}
            </div>
          </div>

          {/* Badges row */}
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {place.verified && (
              <span
                className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-[650]"
                style={{ background: "#05966918", color: "#059669" }}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Verified
              </span>
            )}
            {languages && languages.map((lang) => (
              <span
                key={lang}
                className="rounded-full px-2 py-0.5 text-[10px] font-[550]"
                style={{ background: "var(--tint)", color: "var(--muted)" }}
              >
                {lang}
              </span>
            ))}
            {place.phone && !place.verified && (
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-[550]"
                style={{ background: "var(--tint)", color: "var(--muted)" }}
              >
                Has phone
              </span>
            )}
          </div>

          {/* Description — compact, 1 line */}
          {place.description && (
            <p className="mt-1.5 text-[13px] line-clamp-1" style={{ color: "var(--ink)", opacity: 0.8 }}>
              {stripPipelineTags(place.description).replace(/, DC\./g, ".").replace(/, DC$/g, "")}
            </p>
          )}

          {/* Contact links */}
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px]" style={{ color: "var(--muted)" }}>
            {place.email && (
              <a href={`mailto:${place.email}`} className="font-[600]" style={{ color: "var(--primary)" }}>
                Email
              </a>
            )}
            {place.website && (
              <a
                href={place.website.startsWith("http") ? place.website : `https://${place.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-[600]"
                style={{ color: "var(--primary)" }}
              >
                Website &rarr;
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
