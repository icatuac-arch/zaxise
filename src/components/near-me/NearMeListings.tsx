"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useMetro } from "@/lib/MetroContext";
import { stripPipelineTags } from "@/data/classifieds";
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
  category: string;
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
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function NearMeListings({
  category,
  searchPlaceholder = "Search businesses...",
  subcategoryHint,
  heading,
  subtitle,
  backLabel = "Near Me",
  compact = false,
}: NearMeListingsProps) {
  const { metro, metroLabel } = useMetro();
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState<number | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  const fetchPlaces = useCallback(
    async (q: string, append = false, nextCursor?: string | null) => {
      if (!metro) return;
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ metro, category, limit: "50" });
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

  // Fetch on metro or category change
  useEffect(() => {
    if (metro) {
      setPlaces([]);
      setCursor(null);
      setSearch("");
      fetchPlaces("");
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

      {/* No metro selected */}
      {!metro && (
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
      {metro && (
        <>
          {/* Search bar — hidden in compact mode */}
          {!compact && <div className="mt-6 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full rounded-[14px] border px-4 py-3 pl-10 text-[14px] outline-none transition-colors focus:ring-2"
              style={{
                borderColor: "var(--line)",
                background: "var(--surface)",
                color: "var(--ink)",
              }}
            />
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--muted)"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>}

          {/* Count — single line in compact, full in normal */}
          {total !== null && !loading && (
            <p className={compact ? "mt-1 text-[12px]" : "mt-3 text-[13px]"} style={{ color: "var(--muted)" }}>
              {places.length} of {total} listings
              {search ? ` matching "${search}"` : ""}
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
                  className="rounded-[14px] border p-5 animate-pulse"
                  style={{ borderColor: "var(--line)", background: "var(--surface)" }}
                >
                  <div className="h-5 w-48 rounded" style={{ background: "var(--line)" }} />
                  <div className="mt-2 h-3 w-32 rounded" style={{ background: "var(--line)" }} />
                  <div className="mt-2 h-3 w-64 rounded" style={{ background: "var(--line)" }} />
                </div>
              ))}
            </div>
          )}

          {/* Listings */}
          {places.length > 0 && (
            <div className="mt-6 space-y-3">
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
                  ? `No results for "${search}" in ${metroLabel}. Try a different search.`
                  : `We don't have listings in this category for ${metroLabel} yet.`}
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
                Load more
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
/*  Place Card                                                         */
/* ------------------------------------------------------------------ */

function PlaceCard({ place }: { place: Place }) {
  const services =
    place.services_offered && place.services_offered.length > 0
      ? place.services_offered.slice(0, 5)
      : null;
  const languages =
    place.languages_spoken && place.languages_spoken.length > 0
      ? place.languages_spoken
      : null;
  const catColor = getCategoryColor(place.category);
  const imageUrl = place.image_url || place.logo_url;
  const locationParts = [place.city, place.state].filter(Boolean).join(", ");

  return (
    <div
      className="rounded-[14px] border p-5 transition-all hover:shadow-md"
      style={{ borderColor: "var(--line)", background: "var(--surface)" }}
    >
      <div className="flex items-start gap-4">
        {/* Image / placeholder */}
        <div className="shrink-0">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={place.business_name}
              className="h-14 w-14 rounded-[10px] object-cover"
              style={{ border: "1px solid var(--line)" }}
            />
          ) : (
            <div
              className="flex h-14 w-14 items-center justify-center rounded-[10px] text-[22px] font-[700] text-white"
              style={{ background: catColor }}
              aria-hidden="true"
            >
              {place.business_name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          {/* Title row */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="text-[17px] font-[650] leading-tight" style={{ color: "var(--ink)" }}>
                {place.business_name}
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]" style={{ color: "var(--muted)" }}>
                {locationParts && <span>{locationParts}</span>}
                {place.subcategory && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-[600]"
                    style={{ background: `${catColor}18`, color: catColor }}
                  >
                    {humanizeSlug(place.subcategory)}
                  </span>
                )}
                {place.verified && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-[600]"
                    style={{ background: "#05966918", color: "#059669" }}
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Verified{place.last_verified_at ? ` ${formatVerifiedDate(place.last_verified_at)}` : ""}
                  </span>
                )}
              </div>
            </div>

            {place.phone && (
              <a
                href={`tel:${place.phone}`}
                className="shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-[600] transition-colors hover:shadow-sm"
                style={{ borderColor: "var(--line)", color: "var(--primary)" }}
                title={`Call ${place.phone}`}
              >
                {place.phone}
              </a>
            )}
          </div>

          {place.address && (
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
              {place.address}
            </p>
          )}

          {place.description && (
            <p className="mt-2 text-[14px] line-clamp-2" style={{ color: "var(--ink)" }}>
              {stripPipelineTags(place.description)}
            </p>
          )}

          {/* Services chips */}
          {services && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {services.map((s) => (
                <span
                  key={s}
                  className="rounded-full px-2.5 py-1 text-[11px] font-[500]"
                  style={{ background: "var(--tint)", color: "var(--ink)" }}
                >
                  {s}
                </span>
              ))}
              {place.services_offered && place.services_offered.length > 5 && (
                <span
                  className="rounded-full px-2.5 py-1 text-[11px] font-[500]"
                  style={{ color: "var(--muted)" }}
                >
                  +{place.services_offered.length - 5} more
                </span>
              )}
            </div>
          )}

          {/* Languages + contact row */}
          <div className="mt-3 flex flex-wrap items-center gap-3 text-[12px]" style={{ color: "var(--muted)" }}>
            {languages && (
              <span>
                <strong style={{ fontWeight: 600 }}>Speaks:</strong> {languages.join(", ")}
              </span>
            )}
            {place.email && (
              <a
                href={`mailto:${place.email}`}
                className="font-[600]"
                style={{ color: "var(--primary)" }}
              >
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
