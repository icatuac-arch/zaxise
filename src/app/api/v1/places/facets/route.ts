import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Alias map: display-name / slug variants → canonical DB metro value.
 * Duplicated from ../route.ts to avoid cross-route imports in Next.js App Router.
 */
const METRO_ALIASES: Record<string, string> = {
  // Actual DB values are the targets
  "los-angeles": "la",
  "los angeles": "la",
  "los_angeles": "la",
  "bay-area": "bay-area",
  "bay area": "bay-area",
  "bay_area": "bay-area",
  "san-francisco": "bay-area",
  "san francisco": "bay-area",
  "new-york": "new-york",
  "new york": "new-york",
  "new_york": "new-york",
  "ny": "new-york",
  "nyc": "new-york",
  "washington-dc": "dc",
  "washington dc": "dc",
  "washington_dc": "dc",
  "san-diego": "san-diego",
  "san diego": "san-diego",
  "san_diego": "san-diego",
  "new-jersey": "new-jersey",
  "new jersey": "new-jersey",
  "new_jersey": "new-jersey",
  "nj": "new-jersey",
  "south-florida": "south-florida",
  "south florida": "south-florida",
  "south_florida": "south-florida",
  "miami": "south-florida",
};

function normalizeMetro(raw: string): string {
  const key = raw.trim().toLowerCase();
  if (METRO_ALIASES[key]) return METRO_ALIASES[key];
  // Try hyphen form
  const hyphenated = key.replace(/[\s_]+/g, "-");
  if (METRO_ALIASES[hyphenated]) return METRO_ALIASES[hyphenated];
  // Try underscore form
  const underscored = key.replace(/[\s-]+/g, "_");
  if (METRO_ALIASES[underscored]) return METRO_ALIASES[underscored];
  return hyphenated;
}

const PAGE_SIZE = 1000;

interface FacetRow {
  category: string | null;
  subcategory: string | null;
  city: string | null;
  languages_spoken: string[] | string | null;
}

function increment(map: Record<string, number>, key: string | null) {
  if (!key || !key.trim()) return;
  const k = key.trim();
  map[k] = (map[k] || 0) + 1;
}

/**
 * GET /api/v1/places/facets?metro=bay-area
 * Returns live counts grouped by category, subcategory, city, and language
 * for the given metro area.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawMetro = searchParams.get("metro");

  if (!rawMetro) {
    return NextResponse.json(
      {
        data: null,
        error: {
          code: "MISSING_METRO",
          message: "metro parameter is required",
        },
      },
      { status: 400 },
    );
  }

  const isAll = rawMetro === "all";
  const metro = isAll ? "" : normalizeMetro(rawMetro);
  const sb = getSupabaseAdmin();

  // Paginate to collect all rows — Supabase caps at 1000 per request
  const categories: Record<string, number> = {};
  const subcategories: Record<string, number> = {};
  const cities: Record<string, number> = {};
  const languages: Record<string, number> = {};
  let total = 0;
  let offset = 0;

  try {
    while (true) {
      let q = sb
        .from("classifieds")
        .select("category, subcategory, city, languages_spoken");
      if (!isAll && metro) {
        q = q.eq("metro", metro);
      }
      const { data, error } = await q.range(offset, offset + PAGE_SIZE - 1);

      if (error) {
        console.error("[api/v1/places/facets] DB error:", error.message);
        return NextResponse.json(
          {
            data: null,
            error: {
              code: "DB_ERROR",
              message: "Failed to fetch facets. Please try again.",
              retryable: true,
            },
          },
          { status: 503 },
        );
      }

      if (!data || data.length === 0) break;

      for (const row of data as FacetRow[]) {
        total++;
        increment(categories, row.category);
        increment(subcategories, row.subcategory);
        increment(cities, row.city);

        // languages_spoken is a text[] array
        if (row.languages_spoken) {
          const langs = Array.isArray(row.languages_spoken) ? row.languages_spoken : [row.languages_spoken];
          for (const lang of langs) {
            if (lang) increment(languages, String(lang).trim());
          }
        }
      }

      // If we got fewer rows than the page size, we've reached the end
      if (data.length < PAGE_SIZE) break;
      offset += PAGE_SIZE;
    }
  } catch (err: any) {
    console.error("[api/v1/places/facets] Unexpected error:", err?.message || err);
    return NextResponse.json(
      {
        data: null,
        error: {
          code: "INTERNAL_ERROR",
          message: "An unexpected error occurred.",
          debug: process.env.NODE_ENV === "development" ? String(err) : undefined,
        },
      },
      { status: 500 },
    );
  }

  // Sort each facet by count descending
  const sortDesc = (obj: Record<string, number>) =>
    Object.fromEntries(
      Object.entries(obj).sort(([, a], [, b]) => b - a),
    );

  return NextResponse.json({
    data: {
      category: sortDesc(categories),
      subcategory: sortDesc(subcategories),
      city: sortDesc(cities),
      language: sortDesc(languages),
      total,
    },
    meta: {
      asOf: new Date().toISOString(),
      metro: metro || "all",
    },
    error: null,
  });
}
