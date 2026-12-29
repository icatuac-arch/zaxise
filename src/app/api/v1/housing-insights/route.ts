import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/v1/housing-insights?metro=Bay Area
 * Returns housing insights for the given metro. Randomly picks a subset.
 */
export async function GET(request: NextRequest) {
  const metro = request.nextUrl.searchParams.get("metro") || "national";
  const all = request.nextUrl.searchParams.get("all") === "1";
  const sb = getSupabaseAdmin();

  // Try metro-specific insights
  const { data } = await sb
    .from("site_settings")
    .select("value")
    .eq("key", `housing_insights_${metro}`)
    .single();

  let insights = data?.value?.insights || [];
  let source: "metro" | "national" = "metro";

  // Fallback to national insights
  if (insights.length === 0 && metro !== "national") {
    source = "national";
    const { data: national } = await sb
      .from("site_settings")
      .select("value")
      .eq("key", "housing_insights_national")
      .single();
    insights = national?.value?.insights || [];
  }

  // If all=1, return every insight; otherwise shuffle and pick 3
  const picked = all
    ? insights
    : [...insights].sort(() => Math.random() - 0.5).slice(0, 3);

  return NextResponse.json({
    metro,
    source,
    insights: picked,
    total: insights.length,
  }, {
    headers: { "Cache-Control": "no-store" },
  });
}

/**
 * POST /api/v1/housing-insights
 * Ingest housing insights for a metro. Called by Gundya.
 * Body: { metro, insights: [{ type, text, source }] }
 */
export async function POST(request: NextRequest) {
  const { validateApiKey } = await import("@/lib/auth");
  const auth = await validateApiKey(request);
  if (!auth.valid) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const body = await request.json();
  const metro = body.metro || "national";
  const insights = body.insights || [];

  if (!Array.isArray(insights) || insights.length === 0) {
    return NextResponse.json({ error: "insights array is required" }, { status: 400 });
  }

  const sb = getSupabaseAdmin();
  const { error } = await sb
    .from("site_settings")
    .upsert({
      key: `housing_insights_${metro}`,
      value: {
        metro,
        insights,
        updated_at: new Date().toISOString(),
      },
    }, { onConflict: "key" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, metro, count: insights.length });
}
