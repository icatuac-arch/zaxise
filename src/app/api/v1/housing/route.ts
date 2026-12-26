import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/v1/housing?metro=bay-area
 * Returns housing market data for the given metro (or national).
 */
export async function GET(request: NextRequest) {
  const metro = request.nextUrl.searchParams.get("metro") || "national";

  const sb = getSupabaseAdmin();

  // Try to get metro-specific data from site_settings
  const { data } = await sb
    .from("site_settings")
    .select("value")
    .eq("key", `housing_${metro}`)
    .single();

  if (data?.value) {
    return NextResponse.json({
      data: data.value,
      meta: { metro, source: "live" },
    }, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" },
    });
  }

  // Fall back to national data
  const { data: national } = await sb
    .from("site_settings")
    .select("value")
    .eq("key", "housing_national")
    .single();

  if (national?.value) {
    return NextResponse.json({
      data: national.value,
      meta: { metro: "national", source: "live" },
    }, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" },
    });
  }

  // Static fallback
  return NextResponse.json({
    data: {
      median_home_price: 412000,
      avg_mortgage_rate: 6.85,
      avg_rent_2br: 1850,
      price_to_rent_ratio: 18.6,
      yoy_price_change: 4.2,
      updated_at: "2026-12-01",
      source: "National averages (static fallback)",
    },
    meta: { metro: "national", source: "static" },
  }, {
    headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" },
  });
}

/**
 * POST /api/v1/housing
 * Ingest housing market data. Requires x-api-key.
 * Body: { metro, median_home_price, avg_mortgage_rate, avg_rent_2br, ... }
 */
export async function POST(request: NextRequest) {
  const { validateApiKey } = await import("@/lib/auth");
  const auth = await validateApiKey(request);
  if (!auth.valid) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const body = await request.json();
  const metro = body.metro || "national";

  const sb = getSupabaseAdmin();
  const { error } = await sb
    .from("site_settings")
    .upsert({
      key: `housing_${metro}`,
      value: {
        ...body,
        updated_at: body.updated_at || new Date().toISOString(),
      },
    }, { onConflict: "key" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, metro });
}
