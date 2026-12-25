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
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(3);
    sections.internships = { status: error ? "error" : "ok", data: data ?? [], error: error?.message };
  } catch (e) {
    sections.internships = { status: "error", data: [], error: String(e) };
  }

  // Deals
  try {
    const { data, error } = await sb
      .from("tech_deals")
      .select("id, title, category, current_price, currency, retailer, deal_url")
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
      .select("id, name, type, country, description, image_url")
      .eq("status", "published")
      .limit(6);
    sections.travel = { status: error ? "error" : "ok", data: data ?? [], error: error?.message };
  } catch (e) {
    sections.travel = { status: "error", data: [], error: String(e) };
  }

  // Classifieds (metro-filtered if provided)
  try {
    let query = sb
      .from("classifieds")
      .select("id, business_name, category, metro, phone, website")
      .eq("status", "active")
      .limit(6);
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
