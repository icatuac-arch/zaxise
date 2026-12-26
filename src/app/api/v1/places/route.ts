import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/v1/places
 * Directory listings filtered by metro and category.
 * Query params: metro (required), category, diet, q, cursor, limit
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const metro = searchParams.get("metro");
  const category = searchParams.get("category");
  const q = searchParams.get("q");
  const limit = Math.min(Number(searchParams.get("limit")) || 50, 200);
  const cursor = searchParams.get("cursor");

  if (!metro) {
    return NextResponse.json(
      { data: null, error: { code: "MISSING_METRO", message: "metro parameter is required" } },
      { status: 400 }
    );
  }

  const sb = getSupabaseAdmin();
  let query = sb
    .from("classifieds")
    .select("id, business_name, category, subcategory, metro, city, address, phone, website, description, services_offered, languages_spoken", { count: "exact" })
    .eq("metro", metro)
    .order("business_name")
    .limit(limit);

  if (category) query = query.eq("category", category);
  if (q) query = query.ilike("business_name", `%${q}%`);
  if (cursor) query = query.gt("id", cursor);

  const { data, error, count } = await query;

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
      total: count ?? null,
    },
    error: null,
  });
}
