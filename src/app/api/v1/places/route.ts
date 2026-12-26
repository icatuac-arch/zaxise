import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Alias map: display-name / slug variants → canonical DB metro value.
 * The classifieds table stores short slugs like "la", "bay-area", etc.
 */
const METRO_ALIASES: Record<string, string> = {
  "los-angeles": "la",
  "los angeles": "la",
  "bay-area": "bay-area",
  "bay area": "bay-area",
  "san-francisco": "bay-area",
  "san francisco": "bay-area",
  "new-york": "nyc",
  "new york": "nyc",
  "washington-dc": "dc",
  "washington dc": "dc",
  "san-diego": "san-diego",
  "san diego": "san-diego",
};

function normalizeMetro(raw: string): string {
  // lowercase, trim
  const key = raw.trim().toLowerCase();
  // Check alias map first
  if (METRO_ALIASES[key]) return METRO_ALIASES[key];
  // Convert spaces to hyphens and check again
  const slugged = key.replace(/\s+/g, "-");
  if (METRO_ALIASES[slugged]) return METRO_ALIASES[slugged];
  // Return the slugged version as-is (covers metros that match DB directly)
  return slugged;
}

/**
 * GET /api/v1/places
 * Directory listings filtered by metro and category.
 * Query params: metro (required), category, diet, q, cursor, limit
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawMetro = searchParams.get("metro");
  const category = searchParams.get("category");
  const q = searchParams.get("q");
  const limit = Math.min(Number(searchParams.get("limit")) || 50, 200);
  const cursor = searchParams.get("cursor");

  if (!rawMetro) {
    return NextResponse.json(
      { data: null, error: { code: "MISSING_METRO", message: "metro parameter is required" } },
      { status: 400 }
    );
  }

  const metro = normalizeMetro(rawMetro);

  const sb = getSupabaseAdmin();

  // 1. Get stable total count (without cursor) so it doesn't change per page
  let totalQuery = sb
    .from("classifieds")
    .select("id", { count: "exact", head: true })
    .eq("metro", metro);
  if (category) totalQuery = totalQuery.eq("category", category);
  if (q) totalQuery = totalQuery.ilike("business_name", `%${q}%`);
  const { count: total } = await totalQuery;

  // 2. Fetch page of data — order by id for stable keyset pagination
  let query = sb
    .from("classifieds")
    .select("id, business_name, category, subcategory, metro, city, address, phone, website, description, services_offered, languages_spoken")
    .eq("metro", metro)
    .order("id")
    .limit(limit);

  if (category) query = query.eq("category", category);
  if (q) query = query.ilike("business_name", `%${q}%`);
  if (cursor) query = query.gt("id", cursor);

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      { data: null, meta: { requestId: crypto.randomUUID() }, error: { code: "DB_ERROR", message: error.message, retryable: true } },
      { status: 503 }
    );
  }

  const nextCursor = data && data.length === limit ? data[data.length - 1].id : null;

  return NextResponse.json({
    data: data ?? [],
    meta: {
      requestId: crypto.randomUUID(),
      asOf: new Date().toISOString(),
      metro,
      category,
      nextCursor,
      count: data?.length ?? 0,
      total: total ?? null,
    },
    error: null,
  });
}
