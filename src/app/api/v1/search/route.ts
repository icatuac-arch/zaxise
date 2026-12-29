import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/v1/search?q=...&type=...&metro=...&limit=40&offset=0
 *
 * Unified search across the search_index table.
 * Uses full-text search (tsvector) when the fts column is populated,
 * falls back to ILIKE on title + description + keywords.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q")?.trim();
  const type = searchParams.get("type");
  const rawMetro = searchParams.get("metro");
  // Normalize metro: try both slug and display name forms
  const metro = rawMetro ? rawMetro.trim().toLowerCase().replace(/\s+/g, "-") : null;

  // Validate limit: must be a positive integer 1-100
  const rawLimit = searchParams.get("limit");
  let limit = 40; // default
  if (rawLimit !== null) {
    const parsed = Number(rawLimit);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
      return NextResponse.json(
        { data: [], error: { code: "INVALID_LIMIT", message: "limit must be an integer between 1 and 100" } },
        { status: 400 }
      );
    }
    limit = parsed;
  }

  // Validate offset: must be a non-negative integer
  const rawOffset = searchParams.get("offset");
  let offset = 0; // default
  if (rawOffset !== null) {
    const parsed = Number(rawOffset);
    if (!Number.isInteger(parsed) || parsed < 0) {
      return NextResponse.json(
        { data: [], error: { code: "INVALID_OFFSET", message: "offset must be a non-negative integer" } },
        { status: 400 }
      );
    }
    offset = parsed;
  }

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
    if (metro) query = query.or(`metro.eq.${metro},metro.ilike.${rawMetro}`);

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
      if (metro) query = query.or(`metro.eq.${metro},metro.ilike.${rawMetro}`);

      const result = await query;
      data = result.data;
    } catch {
      data = [];
    }
  }

  // Also search internships table (not in search_index)
  // Skip when metro filter is active — internships don't have metro data
  if ((!type || type === "internship") && !metro) {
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

  // Also search tech_deals table (not always in search_index)
  // Skip when metro filter is active — deals don't have metro data
  if ((!type || type === "deal") && !metro) {
    try {
      const pattern = `%${q}%`;
      // Get latest feed date first
      const { data: feedDates } = await sb
        .from("tech_deals_feeds")
        .select("feed_date")
        .order("feed_date", { ascending: false })
        .limit(1);
      const latestFeed = feedDates?.[0]?.feed_date;

      let dealsQuery = sb
        .from("tech_deals")
        .select("id, product_name, brand, category, retailer, price_current, price_list, discount_pct, image_url, product_url")
        .gt("price_current", 0)
        .or(`product_name.ilike.${pattern},brand.ilike.${pattern},category.ilike.${pattern}`)
        .limit(20);
      if (latestFeed) dealsQuery = dealsQuery.eq("feed_date", latestFeed);
      const { data: deals } = await dealsQuery;

      if (deals && deals.length > 0) {
        // Deduplicate by product_name (keep first = cheapest or most relevant)
        const existingIds = new Set((data || []).filter((r) => r.source_type === "deal").map((r) => r.source_id));
        const seenNames = new Set<string>();
        const dealRows: Row[] = deals
          .filter((d) => {
            if (existingIds.has(d.id)) return false;
            const key = d.product_name.toLowerCase();
            if (seenNames.has(key)) return false;
            seenNames.add(key);
            return true;
          })
          .map((d) => ({
            source_type: "deal",
            source_id: d.id,
            title: d.product_name,
            description: `${d.brand || ""} ${d.retailer || ""} $${d.price_current}${d.discount_pct ? ` (${d.discount_pct}% off)` : ""}`,
            keywords: `deal discount ${d.category || ""} ${d.brand || ""} ${d.retailer || ""} technology`,
            url: `/deals?search=${encodeURIComponent(d.product_name)}`,
            metro: null,
            category: d.category,
            image_url: d.image_url,
            metadata: { price: d.price_current, list_price: d.price_list, discount: d.discount_pct, retailer: d.retailer },
          }));
        data = [...(data || []), ...dealRows];
      }
    } catch {
      // tech_deals table may not exist — continue
    }
  }

  // Add static page results for common queries that aren't in search_index
  const qCheck = q.toLowerCase();
  const staticPages: Row[] = [];
  if (/hous|rent|buy|mortgage|real.estate|property/i.test(qCheck)) {
    staticPages.push(
      { source_type: "page", source_id: "life-housing", title: "Housing Insights", description: "Metro-specific housing data, prices, and market trends.", keywords: "housing rent buy mortgage property real estate market", url: "/life/housing", metro: null, category: "Life", image_url: null, metadata: null },
      { source_type: "page", source_id: "rent-or-buy", title: "Rent or Buy Calculator", description: "Compare the costs of renting vs buying a home in your area.", keywords: "rent buy calculator mortgage housing", url: "/rent-or-buy", metro: null, category: "Calculator", image_url: null, metadata: null },
    );
  }
  if (/visa|immigrat|passport|green.card|h1b|h-1b/i.test(qCheck)) {
    staticPages.push(
      { source_type: "page", source_id: "life-visa", title: "Visa & Immigration Guide", description: "Comprehensive guide to US visa types, green cards, and immigration.", keywords: "visa immigration h1b green card passport", url: "/life/immigration", metro: null, category: "Life", image_url: null, metadata: null },
    );
  }
  if (/tax|filing|irs|w-?2|1099/i.test(qCheck)) {
    staticPages.push(
      { source_type: "page", source_id: "life-tax", title: "Money & Tax Resources", description: "Tax filing guides, financial planning, and resources for US residents.", keywords: "tax filing irs w2 1099 deduction money", url: "/life/money", metro: null, category: "Life", image_url: null, metadata: null },
    );
  }
  if (staticPages.length > 0) {
    data = [...(data || []), ...staticPages];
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

    // Fix classified URLs: /near-me/{Category Name} → /near-me?category={slug}
    let rawUrl = row.url || "";
    if (rawUrl.startsWith("/near-me/") && !rawUrl.includes("?")) {
      const catPart = decodeURIComponent(rawUrl.replace("/near-me/", ""));
      // Convert display name to slug
      const slug = catPart.toLowerCase().replace(/[&,]+/g, "-").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
      rawUrl = `/near-me?category=${slug}`;
    }
    let safeUrl = rawUrl;

    return {
      type: row.source_type,
      id: row.source_id,
      title: row.title || "",
      description: row.description || "",
      url: safeUrl,
      category: row.category || "",
      metro: row.metro || "",
      image_url: row.image_url || "",
      metadata: row.metadata,
      score,
    };
  });

  results.sort((a, b) => b.score - a.score);

  const totalCount = results.length;
  const paged = results.slice(offset, offset + limit);

  return NextResponse.json({
    data: paged,
    meta: {
      requestId: crypto.randomUUID(),
      asOf: new Date().toISOString(),
      query: q,
      type: type || null,
      metro: metro || null,
      totalCount,
      count: paged.length,
      limit,
      offset,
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
