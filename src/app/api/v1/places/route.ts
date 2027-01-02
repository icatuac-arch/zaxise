import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Alias map: display-name / slug variants → canonical DB metro value.
 * The classifieds table stores short slugs like "la", "bay-area", etc.
 */
const METRO_ALIASES: Record<string, string> = {
  "los-angeles": "la", "los angeles": "la", "los_angeles": "la",
  "bay-area": "bay-area", "bay area": "bay-area", "bay_area": "bay-area",
  "san-francisco": "bay-area", "san francisco": "bay-area",
  "new-york": "new-york", "new york": "new-york", "new_york": "new-york",
  "ny": "new-york", "nyc": "new-york",
  "washington-dc": "dc", "washington dc": "dc", "washington_dc": "dc",
  "san-diego": "san-diego", "san diego": "san-diego", "san_diego": "san-diego",
  "new-jersey": "new-jersey", "new jersey": "new-jersey", "new_jersey": "new-jersey", "nj": "new-jersey",
  "south-florida": "south-florida", "south florida": "south-florida", "south_florida": "south-florida", "miami": "south-florida",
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
 * Map URL-friendly category slugs to the DB category names.
 * The classifieds table stores full names like "Food & Grocery", not slugs.
 */
const CATEGORY_SLUG_TO_DB: Record<string, string[]> = {
  // New 12-category taxonomy (post Gundya recategorization Dec 26)
  "food-grocery": ["Food & Grocery"],
  "kids-learning": ["Kids & Learning"],
  "health-wellness": ["Health & Wellness"],
  "health": ["Health & Wellness"],
  "money-legal": ["Money, Legal & Documents"],
  "travel-india": ["Travel & India Connect"],
  "wedding-events": ["Wedding & Events"],
  "home-daily": ["Home & Daily Life"],
  "electronics": ["Electronics & Repair"],
  "electronics-repair": ["Electronics & Repair"],
  "real-estate": ["Real Estate"],
  "beauty": ["Beauty & Personal"],
  "faith-community": ["Faith & Community"],
  "education": ["Education Institutes"],
  // Legacy slugs that still work
  "professional": ["Money, Legal & Documents"],
  "financial": ["Money, Legal & Documents"],
  "culture-faith": ["Faith & Community"],
  "learning": ["Kids & Learning"],
  "community": ["Faith & Community"],
  "travel-money": ["Travel & India Connect"],
};

function resolveCategory(slug: string): string[] | null {
  if (CATEGORY_SLUG_TO_DB[slug]) return CATEGORY_SLUG_TO_DB[slug];
  // If no mapping, try the slug as-is (direct DB name)
  return null;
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
  const rawQ = searchParams.get("q");
  // Escape SQL ILIKE wildcards in search query
  const q = rawQ ? rawQ.replace(/[%_]/g, "\\$&") : null;
  const cursor = searchParams.get("cursor");

  // Validate offset param
  const rawOffset = searchParams.get("offset");
  if (rawOffset !== null) {
    const off = Number(rawOffset);
    if (isNaN(off) || off < 0 || !Number.isInteger(off)) {
      return NextResponse.json(
        { data: null, error: { code: "INVALID_PARAM", message: "offset must be a non-negative integer. Use cursor-based pagination (nextCursor) for best results." } },
        { status: 400 }
      );
    }
  }
  const offset = rawOffset !== null ? Number(rawOffset) : 0;

  // Validate limit
  const rawLimit = Number(searchParams.get("limit"));
  if (searchParams.has("limit") && (isNaN(rawLimit) || rawLimit < 1 || !Number.isInteger(rawLimit))) {
    return NextResponse.json(
      { data: null, error: { code: "INVALID_PARAM", message: "limit must be a positive integer" } },
      { status: 400 }
    );
  }
  const limit = Math.min(rawLimit || 50, 200);

  if (!rawMetro && !q && !category) {
    return NextResponse.json(
      { data: null, error: { code: "MISSING_PARAM", message: "metro, q, or category parameter is required" } },
      { status: 400 }
    );
  }

  const metro = rawMetro ? normalizeMetro(rawMetro) : null;
  const dbCategories = category ? resolveCategory(category) : null;

  const sb = getSupabaseAdmin();

  // 1. Get stable total count (without cursor) so it doesn't change per page
  let totalQuery = sb
    .from("classifieds")
    .select("id", { count: "exact", head: true });
  if (metro) totalQuery = totalQuery.eq("metro", metro);
  if (dbCategories) {
    totalQuery = totalQuery.in("category", dbCategories);
  } else if (category) {
    totalQuery = totalQuery.eq("category", category);
  }
  if (q) {
    // Search: phrase match in name/category/description
    const pattern = `%${q}%`;
    totalQuery = totalQuery.or(`business_name.ilike.${pattern},category.ilike.${pattern},description.ilike.${pattern}`);
  }
  const { count: total } = await totalQuery;

  const isElectronics = (dbCategories?.includes("Electronics & Repair") || category === "Electronics & Repair") && !q && !cursor && offset === 0;
  const selectCols = "id, business_name, category, subcategory, metro, city, state, address, phone, email, website, description, services_offered, languages_spoken, hours, price_range, image_url, logo_url, verified, last_verified_at, claimed_by";

  let data: any[] | null = null;
  let error: any = null;

  if (isElectronics) {
    // Two queries: repair subcategories first, then fill with others
    const catFilter = dbCategories || [category!];
    let repairQ = sb.from("classifieds").select(selectCols).in("category", catFilter).in("subcategory", ["computer-repair", "phone-repair"]).is("retired_at", null).order("id").limit(limit);
    let otherQ = sb.from("classifieds").select(selectCols).in("category", catFilter).not("subcategory", "in", '("computer-repair","phone-repair")').is("retired_at", null).order("id").limit(limit);
    if (metro) { repairQ = repairQ.eq("metro", metro); otherQ = otherQ.eq("metro", metro); }
    const [r1, r2] = await Promise.all([repairQ, otherQ]);
    error = r1.error || r2.error;
    if (!error) {
      const seen = new Set<string>();
      const merged: any[] = [];
      for (const row of [...(r1.data || []), ...(r2.data || [])]) {
        if (!seen.has(row.id)) { seen.add(row.id); merged.push(row); }
      }
      data = merged.slice(0, limit);
    }
  } else {
    // 2. Fetch page of data — order by id for stable keyset pagination
    let query = sb.from("classifieds").select(selectCols).order("id").limit(limit);
    if (metro) query = query.eq("metro", metro);
    if (dbCategories) { query = query.in("category", dbCategories); }
    else if (category) { query = query.eq("category", category); }
    if (q) {
      const pattern = `%${q}%`;
      query = query.or(`business_name.ilike.${pattern},category.ilike.${pattern},description.ilike.${pattern}`);
    }
    if (cursor) { query = query.gt("id", cursor); }
    else if (offset > 0) { query = query.range(offset, offset + limit - 1); }
    const result = await query;
    data = result.data;
    error = result.error;
  }

  if (error) {
    console.error("[api/v1/places] DB error:", error.message);
    return NextResponse.json(
      { data: null, meta: { requestId: crypto.randomUUID() }, error: { code: "DB_ERROR", message: "Failed to fetch listings. Please try again.", retryable: true } },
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
