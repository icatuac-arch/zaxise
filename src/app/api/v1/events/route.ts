import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/v1/events
 * Returns upcoming events from the shared events table (IndianPrograms).
 * Query params: metro, category, limit, from, to
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const metro = searchParams.get("metro");
  const category = searchParams.get("category");
  const dateFrom = searchParams.get("from");
  const dateTo = searchParams.get("to");

  // Validate limit
  const rawLimit = Number(searchParams.get("limit"));
  if (searchParams.has("limit") && (isNaN(rawLimit) || rawLimit < 1)) {
    return NextResponse.json(
      { data: null, error: { code: "INVALID_PARAM", message: "limit must be a positive integer" } },
      { status: 400 }
    );
  }
  const limit = Math.min(Math.floor(rawLimit) || 10, 30);

  const sb = getSupabaseAdmin();
  const today = new Date().toISOString().split("T")[0];

  let query = sb
    .from("events")
    .select("id, title, date, time, venue, city, state, metro_region, category, language, price, image_url")
    .eq("status", "published")
    .is("deleted_at", null)
    .gte("date", dateFrom || today)
    .order("date", { ascending: true })
    .limit(limit);

  if (metro) query = query.eq("metro_region", metro);
  if (category) query = query.eq("category", category);
  if (dateTo) query = query.lte("date", dateTo);

  const { data, error } = await query;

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
    },
    error: null,
  }, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
