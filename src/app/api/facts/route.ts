import { randomInt } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAllFactsBundled } from "@/lib/facts/all-facts-loader";
import {
  getAllFacts,
  getFactsByCategory,
  getFactById,
  getRandomFact,
  getTodaysFact,
  searchFacts,
  getCategoryCounts,
} from "../../../lib/facts/facts";
import { CATEGORIES } from "../../../lib/schema";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/** Merge Supabase facts into responses where relevant */
async function getSupabaseFacts(category?: string, limit = 50): Promise<any[]> {
  try {
    const sb = getSupabaseAdmin();
    let q = sb.from("facts").select("id, category, text, explanation, source_name, tags, difficulty");
    if (category) q = q.ilike("category", `%${category}%`);
    q = q.limit(limit);
    const { data } = await q;
    return (data || []).map((f: any) => ({
      id: f.id,
      text: f.text,
      explanation: f.explanation,
      category: f.category,
      source: { name: f.source_name },
      tags: f.tags,
      difficulty: f.difficulty,
    }));
  } catch {
    return [];
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const category = searchParams.get("category");
  const rawPage = searchParams.get("page") || "1";
  const rawLimit = searchParams.get("limit") || "20";

  // Validate that page and limit are valid integers
  if (!/^\d+$/.test(rawPage)) {
    return NextResponse.json(
      { error: { code: "INVALID_PAGE", message: "page must be a positive integer" } },
      { status: 400 }
    );
  }
  if (!/^\d+$/.test(rawLimit)) {
    return NextResponse.json(
      { error: { code: "INVALID_LIMIT", message: "limit must be a positive integer" } },
      { status: 400 }
    );
  }

  const page = Math.max(1, parseInt(rawPage, 10));
  const limit = Math.min(100, Math.max(1, parseInt(rawLimit, 10)));
  const query = searchParams.get("q");
  const random = searchParams.get("random");
  const today = searchParams.get("today");
  const counts = searchParams.get("counts");

  // Return category counts (bundled + Supabase)
  if (counts === "true") {
    const bundledCounts = getCategoryCounts();
    // Get Supabase category counts (paginate past 1000-row default)
    const sbCounts: Record<string, number> = {};
    try {
      const sb = getSupabaseAdmin();
      let from = 0;
      const pageSize = 1000;
      while (true) {
        const { data } = await sb.from("facts").select("category").range(from, from + pageSize - 1);
        if (!data?.length) break;
        for (const f of data) {
          const cat = f.category || "uncategorized";
          sbCounts[cat] = (sbCounts[cat] || 0) + 1;
        }
        if (data.length < pageSize) break;
        from += pageSize;
      }
    } catch {}
    // Merge categories — normalize case (Supabase may have lowercase)
    const canonicalMap = new Map<string, string>();
    for (const c of CATEGORIES) canonicalMap.set(c.toLowerCase(), c);

    const mergedCounts: Record<string, number> = { ...bundledCounts };
    for (const [cat, count] of Object.entries(sbCounts)) {
      const canonical = canonicalMap.get(cat.toLowerCase()) || cat;
      // Skip zero-count or empty categories
      if (count === 0) continue;
      mergedCounts[canonical] = (mergedCounts[canonical] || 0) + count;
    }
    // Filter out categories with 0 facts
    const allCategories = [...new Set([...CATEGORIES, ...Object.keys(mergedCounts)])]
      .filter(c => (mergedCounts[c] || 0) > 0);

    return NextResponse.json({
      categories: allCategories,
      counts: mergedCounts,
      total: Object.values(mergedCounts).reduce((a, b) => a + b, 0),
    });
  }

  // Return today's fact
  if (today === "true") {
    return NextResponse.json({ fact: getTodaysFact() });
  }

  // Return a random fact from the 40K+ bundled facts (imported at build time)
  if (random === "true") {
    const allFacts = getAllFactsBundled();
    let fact = allFacts[randomInt(allFacts.length)];
    for (let i = 0; i < 5 && (!fact || !fact.text || !fact.text.trim()); i++) {
      fact = allFacts[randomInt(allFacts.length)];
    }
    if (fact?.text?.trim()) {
      return NextResponse.json({ fact }, {
        headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
      });
    }

    // Fallback: Supabase (non-India categories)
    try {
      const sb = getSupabaseAdmin();
      const { count } = await sb.from("facts")
        .select("id", { count: "exact", head: true })
        .not("category", "like", "india-%")
        .neq("category", "India");
      if (count && count > 0) {
        const offset = Math.floor(Math.random() * count);
        const { data } = await sb.from("facts")
          .select("id, category, text, explanation, source_name, tags, difficulty")
          .not("category", "like", "india-%")
          .neq("category", "India")
          .range(offset, offset)
          .limit(1);
        if (data?.[0]?.text?.trim()) {
          const f = data[0];
          return NextResponse.json({
            fact: { id: f.id, text: f.text, explanation: f.explanation, category: f.category },
          }, { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } });
        }
      }
    } catch {}

    return NextResponse.json({
      fact: { text: "The universe is estimated to be about 13.8 billion years old.", category: "Space" },
    }, { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } });
  }

  // Search with optional category filter (bundled + Supabase)
  if (query) {
    // Get ALL matching bundled facts (unpaginated) so we know the true total
    const bundledAll = searchFacts(query, category || undefined, 1, 100000);
    const bundledTotal = bundledAll.total;

    // Get Supabase search count + results
    let sbTotal = 0;
    let sbResults: any[] = [];
    try {
      const sb = getSupabaseAdmin();
      const { count: c } = await sb.from("facts").select("id", { count: "exact", head: true })
        .or(`text.ilike.%${query}%,category.ilike.%${query}%,explanation.ilike.%${query}%`);
      sbTotal = c || 0;
    } catch {}

    const combinedTotal = bundledTotal + sbTotal;
    const start = (page - 1) * limit;

    let pageFacts: any[];
    if (start < bundledTotal) {
      // Page falls within bundled results
      const bundledSlice = bundledAll.facts.slice(start, start + limit);
      if (bundledSlice.length < limit && sbTotal > 0) {
        // Need some Supabase results to fill the page
        const sbNeeded = limit - bundledSlice.length;
        try {
          const sb = getSupabaseAdmin();
          const { data } = await sb.from("facts").select("id, category, text, explanation, source_name, tags")
            .or(`text.ilike.%${query}%,category.ilike.%${query}%,explanation.ilike.%${query}%`)
            .range(0, sbNeeded - 1);
          if (data?.length) {
            sbResults = data.map((f: any) => ({
              id: f.id, text: f.text, explanation: f.explanation,
              category: f.category, source: { name: f.source_name }, tags: f.tags,
            }));
          }
        } catch {}
        pageFacts = [...bundledSlice, ...sbResults] as any[];
      } else {
        pageFacts = bundledSlice as any[];
      }
    } else {
      // Page falls entirely within Supabase results
      const sbOffset = start - bundledTotal;
      try {
        const sb = getSupabaseAdmin();
        const { data } = await sb.from("facts").select("id, category, text, explanation, source_name, tags")
          .or(`text.ilike.%${query}%,category.ilike.%${query}%,explanation.ilike.%${query}%`)
          .range(sbOffset, sbOffset + limit - 1);
        if (data?.length) {
          sbResults = data.map((f: any) => ({
            id: f.id, text: f.text, explanation: f.explanation,
            category: f.category, source: { name: f.source_name }, tags: f.tags,
          }));
        }
      } catch {}
      pageFacts = sbResults;
    }

    return NextResponse.json({
      facts: pageFacts,
      total: combinedTotal,
      page,
      limit,
      categories: [...CATEGORIES],
    });
  }

  // Filter by category (bundled + Supabase)
  if (category) {
    const result = getFactsByCategory(category, page, limit);
    // Get actual Supabase count for this category (not page-limited)
    let sbCatCount = 0;
    try {
      const sb = getSupabaseAdmin();
      const { count: c } = await sb.from("facts").select("id", { count: "exact", head: true }).ilike("category", `%${category}%`);
      sbCatCount = c || 0;
    } catch {}
    const sbFacts = await getSupabaseFacts(category, limit);
    if (sbFacts.length > 0) {
      result.facts = [...result.facts, ...sbFacts] as any[];
    }
    result.total += sbCatCount;
    return NextResponse.json({
      ...result,
      categories: [...CATEGORIES],
    });
  }

  // Default: return all facts with pagination
  const allFacts = getAllFacts();
  // Get total count from Supabase (don't fetch all rows, just count)
  let sbTotal = 0;
  try {
    const sb = getSupabaseAdmin();
    const { count } = await sb.from("facts").select("id", { count: "exact", head: true });
    sbTotal = count || 0;
  } catch {}
  const total = allFacts.length + sbTotal;

  const start = (page - 1) * limit;
  // Serve from bundled first, then Supabase for overflow
  let paginated: any[];
  if (start < allFacts.length) {
    const bundledSlice = allFacts.slice(start, start + limit);
    if (bundledSlice.length < limit) {
      const sbNeeded = limit - bundledSlice.length;
      const sbFacts = await getSupabaseFacts(undefined, sbNeeded);
      paginated = [...bundledSlice, ...sbFacts];
    } else {
      paginated = bundledSlice;
    }
  } else {
    const sbOffset = start - allFacts.length;
    const sbFacts = await getSupabaseFacts(undefined, limit);
    paginated = sbFacts.slice(sbOffset, sbOffset + limit);
  }

  // Merge categories from bundled + Supabase (paginate to get all rows)
  let sbCatNames: string[] = [];
  try {
    const sb = getSupabaseAdmin();
    const allCats: string[] = [];
    let from = 0;
    const pageSize = 1000;
    while (true) {
      const { data } = await sb.from("facts").select("category").range(from, from + pageSize - 1);
      if (!data?.length) break;
      for (const f of data) if (f.category) allCats.push(f.category);
      if (data.length < pageSize) break;
      from += pageSize;
    }
    sbCatNames = [...new Set(allCats)];
  } catch {}
  const allCategories = [...new Set([...CATEGORIES, ...sbCatNames])];

  return NextResponse.json({
    facts: paginated,
    total,
    page,
    limit,
    categories: allCategories,
  });
}
