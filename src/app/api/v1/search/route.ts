import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/v1/search?q=...&type=...&metro=...&limit=40
 *
 * Unified search across the search_index table.
 * Uses full-text search (tsvector) when the fts column is populated,
 * falls back to ILIKE on title + description + keywords.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q")?.trim();
  const type = searchParams.get("type");
  const metro = searchParams.get("metro");
  const limit = Math.min(Number(searchParams.get("limit")) || 40, 100);

  if (!q) {
    return NextResponse.json(
      { data: [], error: { code: "MISSING_QUERY", message: "q parameter is required" } },
      { status: 400 }
    );
  }

  const sb = getSupabaseAdmin();

  // Try full-text search first (tsvector column "fts")
  let data: Row[] | null = null;
  let usedFts = false;

  try {
    const tsQuery = q
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => `'${w.replace(/'/g, "''")}'`)
      .join(" & ");

    let query = sb
      .from("search_index")
      .select("source_type, source_id, title, description, keywords, url, metro, category, image_url, metadata")
      .textSearch("fts", tsQuery, { type: "plain", config: "english" })
      .limit(limit);

    if (type) query = query.eq("source_type", type);
    if (metro) query = query.eq("metro", metro);

    const result = await query;
    if (result.data && result.data.length > 0) {
      data = result.data;
      usedFts = true;
    }
  } catch {
    // fts column may not exist or not be populated — fall through to ILIKE
  }

  // Fallback: ILIKE search on title, description, keywords
  if (!data || data.length === 0) {
    try {
      const pattern = `%${q}%`;
      let query = sb
        .from("search_index")
        .select("source_type, source_id, title, description, keywords, url, metro, category, image_url, metadata")
        .or(`title.ilike.${pattern},description.ilike.${pattern},keywords.ilike.${pattern}`)
        .limit(limit);

      if (type) query = query.eq("source_type", type);
      if (metro) query = query.eq("metro", metro);

      const result = await query;
      data = result.data;
    } catch {
      data = [];
    }
  }

  // Also search internships table (not in search_index)
  if (!type || type === "internship") {
    try {
      const today = new Date().toISOString().split("T")[0];
      const pattern = `%${q}%`;
      const { data: internships } = await sb
        .from("internships")
        .select("id, title, company, location, vertical, pay, application_deadline, apply_url")
        .is("retired_at", null)
        .or(`application_deadline.is.null,application_deadline.gte.${today}`)
        .or(`title.ilike.${pattern},company.ilike.${pattern},location.ilike.${pattern}`)
        .limit(20);

      if (internships && internships.length > 0) {
        const internshipRows: Row[] = internships.map((i) => ({
          source_type: "internship",
          source_id: i.id,
          title: `${i.title} — ${i.company}`,
          description: `${i.location}${i.pay ? ` · ${i.pay}` : ""}${i.application_deadline ? ` · Apply by ${i.application_deadline}` : ""}`,
          keywords: `${i.company} ${i.vertical} internship`,
          url: `/internships?search=${encodeURIComponent(i.company)}`,
          metro: null,
          category: i.vertical,
          image_url: null,
          metadata: { company: i.company, pay: i.pay, apply_url: i.apply_url },
        }));
        data = [...(data || []), ...internshipRows];
      }
    } catch {
      // internships table may not exist — continue
    }
  }

  // Score and format results
  const qLower = q.toLowerCase();
  const terms = qLower.split(/\s+/).filter(Boolean);

  const results = (data || []).map((row) => {
    let score = 1;
    const titleLower = (row.title || "").toLowerCase();
    const descLower = (row.description || "").toLowerCase();
    const kwLower = (row.keywords || "").toLowerCase();

    for (const term of terms) {
      if (titleLower.includes(term)) score += 3;
      if (descLower.includes(term)) score += 1;
      if (kwLower.includes(term)) score += 1;
      // Bonus for exact title word match
      if (titleLower.split(/\s+/).includes(term)) score += 2;
    }

    return {
      type: row.source_type,
      id: row.source_id,
      title: row.title || "",
      description: row.description || "",
      url: row.url || "",
      category: row.category || "",
      metro: row.metro || "",
      image_url: row.image_url || "",
      metadata: row.metadata,
      score,
    };
  });

  results.sort((a, b) => b.score - a.score);

  return NextResponse.json({
    data: results,
    meta: {
      requestId: crypto.randomUUID(),
      asOf: new Date().toISOString(),
      query: q,
      type: type || null,
      metro: metro || null,
      count: results.length,
      method: usedFts ? "fts" : "ilike",
    },
    error: null,
  });
}

interface Row {
  source_type: string;
  source_id: string;
  title: string | null;
  description: string | null;
  keywords: string | null;
  url: string | null;
  metro: string | null;
  category: string | null;
  image_url: string | null;
  metadata: Record<string, unknown> | null;
}
