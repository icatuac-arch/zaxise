import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/v1/home
 * Aggregated homepage feed — returns section data with per-section status.
 * Public, cacheable.
 */
export async function GET(request: NextRequest) {
  const metro = request.nextUrl.searchParams.get("metro") || null;
  const sb = getSupabaseAdmin();

  const sections: Record<string, { status: string; data: unknown; error?: string }> = {};

  // Internships
  try {
    const { data, error } = await sb
      .from("internships")
      .select("id, company, title, location, work_mode, application_deadline, apply_url")
      .order("created_at", { ascending: false })
      .limit(8);
    sections.internships = { status: error ? "error" : "ok", data: data ?? [], error: error?.message };
  } catch (e) {
    sections.internships = { status: "error", data: [], error: String(e) };
  }

  // Deals
  try {
    const { data, error } = await sb
      .from("tech_deals")
      .select("id, product_name, category, price_current, retailer, product_url")
      .order("created_at", { ascending: false })
      .limit(5);
    sections.deals = { status: error ? "error" : "ok", data: data ?? [], error: error?.message };
  } catch (e) {
    sections.deals = { status: "error", data: [], error: String(e) };
  }

  // Travel
  try {
    const { data, error } = await sb
      .from("travel_entities")
      .select("id, name, entity_type, description, image_url")
      .limit(6);
    sections.travel = { status: error ? "error" : "ok", data: data ?? [], error: error?.message };
  } catch (e) {
    sections.travel = { status: "error", data: [], error: String(e) };
  }

  // Classifieds (metro-filtered if provided)
  try {
    let query = sb
      .from("classifieds")
      .select("id, business_name, category, subcategory, metro, city, phone, website")
      .limit(8);
    if (metro) query = query.eq("metro", metro);
    const { data, error } = await query;
    sections.classifieds = { status: error ? "error" : "ok", data: data ?? [], error: error?.message };
  } catch (e) {
    sections.classifieds = { status: "error", data: [], error: String(e) };
  }

  // Theme
  try {
    const { data } = await sb.from("site_appearance").select("active_theme").limit(1).single();
    sections.appearance = { status: "ok", data: { theme: data?.active_theme ?? "luminous-blue" } };
  } catch {
    sections.appearance = { status: "ok", data: { theme: "luminous-blue" } };
  }

  return NextResponse.json(
    {
      data: sections,
      meta: {
        requestId: crypto.randomUUID(),
        asOf: new Date().toISOString(),
        metro,
      },
    },
    {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    }
  );
}
