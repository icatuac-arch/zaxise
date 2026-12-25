import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/v1/search
 * Server-side search across all content types.
 * Query params: q (required), type?, metro?, cursor?, limit=20
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q")?.trim();
  const type = searchParams.get("type");
  const metro = searchParams.get("metro");
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);

  if (!q) {
    return NextResponse.json(
      { data: null, error: { code: "MISSING_QUERY", message: "q parameter is required" } },
      { status: 400 }
    );
  }

  const sb = getSupabaseAdmin();
  const results: { type: string; id: string; title: string; description?: string; href: string; score: number }[] = [];

  // Search internships
  if (!type || type === "internships") {
    try {
      const { data } = await sb
        .from("internships")
        .select("id, company, title, location")
        .eq("status", "active")
        .or(`title.ilike.%${q}%,company.ilike.%${q}%`)
        .limit(limit);
      if (data) {
        for (const d of data) {
          results.push({
            type: "internship",
            id: d.id,
            title: `${d.company}: ${d.title}`,
            description: d.location || undefined,
            href: `/internships/posting/${d.id}`,
            score: d.title.toLowerCase().includes(q.toLowerCase()) ? 3 : 1,
          });
        }
      }
    } catch {}
  }

  // Search classifieds/places
  if (!type || type === "places") {
    try {
      let query = sb
        .from("classifieds")
        .select("id, business_name, category, metro")
        .eq("status", "active")
        .ilike("business_name", `%${q}%`)
        .limit(limit);
      if (metro) query = query.eq("metro", metro);
      const { data } = await query;
      if (data) {
        for (const d of data) {
          results.push({
            type: "place",
            id: d.id,
            title: d.business_name,
            description: `${d.category} · ${d.metro}`,
            href: `/classifieds/${d.metro}/${d.id}`,
            score: 1,
          });
        }
      }
    } catch {}
  }

  // Search deals
  if (!type || type === "deals") {
    try {
      const { data } = await sb
        .from("tech_deals")
        .select("id, title, category")
        .ilike("title", `%${q}%`)
        .limit(limit);
      if (data) {
        for (const d of data) {
          results.push({
            type: "deal",
            id: d.id,
            title: d.title,
            description: d.category || undefined,
            href: "/deals",
            score: 1,
          });
        }
      }
    } catch {}
  }

  // Search travel entities
  if (!type || type === "travel") {
    try {
      const { data } = await sb
        .from("travel_entities")
        .select("id, name, type, country")
        .eq("status", "published")
        .ilike("name", `%${q}%`)
        .limit(limit);
      if (data) {
        for (const d of data) {
          results.push({
            type: "travel",
            id: d.id,
            title: d.name,
            description: `${d.type} · ${d.country}`,
            href: "/travel",
            score: 1,
          });
        }
      }
    } catch {}
  }

  // Sort by score descending
  results.sort((a, b) => b.score - a.score);

  return NextResponse.json({
    data: results.slice(0, limit),
    meta: {
      requestId: crypto.randomUUID(),
      asOf: new Date().toISOString(),
      query: q,
      type,
      metro,
      count: results.length,
    },
    error: null,
  });
}
