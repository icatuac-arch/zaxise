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
  const limit = Math.min(Number(searchParams.get("limit")) || 10, 30);
  const dateFrom = searchParams.get("from");
  const dateTo = searchParams.get("to");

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
    return NextResponse.json({
      data: [],
      meta: { requestId: crypto.randomUUID(), asOf: new Date().toISOString() },
      error: { code: "DB_ERROR", message: error.message, retryable: true },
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
