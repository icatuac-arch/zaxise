import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Alias map: slug / display-name variants → canonical DB metro_region display name.
 * The events table stores display names like "Bay Area", "LA", "DC", etc.
 */
const METRO_ALIASES: Record<string, string> = {
  "los-angeles": "LA", "los_angeles": "LA", "los angeles": "LA", "la": "LA",
  "bay-area": "Bay Area", "bay_area": "Bay Area", "bay area": "Bay Area",
  "san-francisco": "Bay Area", "san_francisco": "Bay Area", "san francisco": "Bay Area",
  "new-york": "New York", "new_york": "New York", "new york": "New York", "nyc": "New York", "ny": "New York",
  "washington-dc": "DC", "washington_dc": "DC", "washington dc": "DC", "dc": "DC",
  "san-diego": "San Diego", "san_diego": "San Diego", "san diego": "San Diego",
  "chicago": "Chicago", "houston": "Houston", "dallas": "Dallas",
  "seattle": "Seattle", "atlanta": "Atlanta", "boston": "Boston",
  "miami": "South Florida", "south-florida": "South Florida", "south_florida": "South Florida",
  "phoenix": "Phoenix", "denver": "Denver", "philadelphia": "Philadelphia",
  "austin": "Austin", "detroit": "Detroit", "minneapolis": "Minneapolis",
  "charlotte": "Charlotte", "raleigh": "Research Triangle", "research-triangle": "Research Triangle",
  "nashville": "Nashville", "columbus": "Columbus",
  "portland": "portland", "sacramento": "Sacramento",
  "tampa": "Tampa", "orlando": "Orlando",
  "new-jersey": "NJ", "new_jersey": "NJ", "new jersey": "NJ", "nj": "NJ",
  "other-cities": "other-cities",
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
  // Fallback: title-case the slug
  return hyphenated.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

/**
 * GET /api/v1/events
 * Returns upcoming events from the shared events table (IndianPrograms).
 * Query params: metro, category, limit, from, to
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawMetro = searchParams.get("metro");
  const metro = rawMetro ? normalizeMetro(rawMetro) : null;
  const category = searchParams.get("category");
  const dateFrom = searchParams.get("from");
  const dateTo = searchParams.get("to");

  // Validate date params
  const dateRe = /^\d{4}-\d{2}-\d{2}$/;
  if (dateFrom && (!dateRe.test(dateFrom) || isNaN(Date.parse(dateFrom)))) {
    return NextResponse.json(
      { data: null, error: { code: "INVALID_PARAM", message: "from must be a valid date (YYYY-MM-DD)" } },
      { status: 400 }
    );
  }
  if (dateTo && (!dateRe.test(dateTo) || isNaN(Date.parse(dateTo)))) {
    return NextResponse.json(
      { data: null, error: { code: "INVALID_PARAM", message: "to must be a valid date (YYYY-MM-DD)" } },
      { status: 400 }
    );
  }

  // Validate limit
  const rawLimit = Number(searchParams.get("limit"));
  if (searchParams.has("limit") && (isNaN(rawLimit) || rawLimit < 1 || !Number.isInteger(rawLimit))) {
    return NextResponse.json(
      { data: null, error: { code: "INVALID_PARAM", message: "limit must be a positive integer" } },
      { status: 400 }
    );
  }
  const limit = Math.min(rawLimit || 10, 100);

  // Pagination support
  const rawOffset = Number(searchParams.get("offset"));
  const offset = (!isNaN(rawOffset) && rawOffset >= 0 && Number.isInteger(rawOffset)) ? rawOffset : 0;

  const sb = getSupabaseAdmin();
  const today = new Date().toISOString().split("T")[0];

  let query = sb
    .from("events")
    .select("id, title, date, time, venue, city, state, metro_region, category, language, price, image_url")
    .eq("status", "published")
    .is("deleted_at", null)
    .gte("date", dateFrom || today)
    .order("date", { ascending: true })
    .range(offset, offset + limit - 1);

  if (metro) query = query.ilike("metro_region", metro);
  if (category) query = query.eq("category", category);
  if (dateTo) query = query.lte("date", dateTo);

  // Also get total count for pagination
  let countQuery = sb
    .from("events")
    .select("id", { count: "exact", head: true })
    .eq("status", "published")
    .is("deleted_at", null)
    .gte("date", dateFrom || today);
  if (metro) countQuery = countQuery.ilike("metro_region", metro);
  if (category) countQuery = countQuery.eq("category", category);
  if (dateTo) countQuery = countQuery.lte("date", dateTo);

  const [{ data, error }, { count: totalCount }] = await Promise.all([query, countQuery]);

  if (error) {
    console.error("[api/v1/events] DB error:", error.message);
    return NextResponse.json({
      data: [],
      meta: { requestId: crypto.randomUUID(), asOf: new Date().toISOString() },
      error: { code: "DB_ERROR", message: "Failed to fetch events. Please try again.", retryable: true },
    }, { status: 503 });
  }

  return NextResponse.json({
    data: data ?? [],
    meta: {
      requestId: crypto.randomUUID(),
      asOf: new Date().toISOString(),
      source: "indianprograms.com",
      metro,
      category,
      count: data?.length ?? 0,
      total: totalCount ?? 0,
      offset,
      limit,
    },
    error: null,
  }, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
