import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const ADMIN_KEY = process.env.NEXT_PUBLIC_ADMIN_KEY;

/**
 * POST /api/v1/search-index
 * Rebuilds the unified search index from all data sources.
 * Admin-only. Call after data changes.
 */
export async function POST(request: NextRequest) {
  const key = request.headers.get("x-admin-key") || new URL(request.url).searchParams.get("key");
  if (!ADMIN_KEY || key !== ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sb = getSupabaseAdmin();
  const results: Record<string, { indexed: number; errors: number }> = {};

  // 1. INDEX EVENTS
  try {
    const { data: events } = await sb
      .from("events")
      .select("id, title, date, venue, city, metro_region, category, image_url")
      .eq("status", "published")
      .is("deleted_at", null)
      .gte("date", new Date().toISOString().split("T")[0]);

    if (events?.length) {
      const rows = events.map((e) => ({
        source_type: "event",
        source_id: e.id,
        title: e.title,
        description: `${e.venue || ""} ${e.city || ""} ${e.date || ""}`.trim(),
        keywords: `${e.category || ""} event concert festival show`,
        url: `https://indianprograms.com/e/${e.id.replace(/-/g, '').substring(0, 7)}`,
        metro: e.metro_region,
        category: e.category,
        image_url: e.image_url,
        metadata: { date: e.date, venue: e.venue, city: e.city },
        indexed_at: new Date().toISOString(),
      }));
      const { error } = await sb.from("search_index").upsert(rows, { onConflict: "source_type,source_id" });
      results.events = { indexed: rows.length, errors: error ? 1 : 0 };
    }
  } catch (e) {
    results.events = { indexed: 0, errors: 1 };
  }

  // 2. INDEX CLASSIFIEDS
  try {
    const { data: classifieds } = await sb
      .from("classifieds")
      .select("id, business_name, category, subcategory, metro, city, phone, website, description, services_offered");

    if (classifieds?.length) {
      const rows = classifieds.map((c) => ({
        source_type: "classified",
        source_id: c.id,
        title: c.business_name,
        description: c.description || c.services_offered || "",
        keywords: `${c.category || ""} ${c.subcategory || ""} ${c.services_offered || ""} local service business`,
        url: `/classifieds/${c.metro}/${c.id}`,
        metro: c.metro,
        category: c.category,
        metadata: { phone: c.phone, website: c.website, city: c.city },
        indexed_at: new Date().toISOString(),
      }));

      // Batch upsert in chunks of 500
      for (let i = 0; i < rows.length; i += 500) {
        await sb.from("search_index").upsert(rows.slice(i, i + 500), { onConflict: "source_type,source_id" });
      }
      results.classifieds = { indexed: rows.length, errors: 0 };
    }
  } catch {
    results.classifieds = { indexed: 0, errors: 1 };
  }

  // 3. INDEX INTERNSHIPS
  try {
    const { data: internships } = await sb
      .from("internships")
      .select("id, company, title, location, work_mode, application_deadline, apply_url");

    if (internships?.length) {
      const rows = internships.map((i) => ({
        source_type: "internship",
        source_id: i.id,
        title: `${i.company}: ${i.title}`,
        description: `${i.location || ""} ${i.work_mode || ""}`,
        keywords: `internship job career student ${i.company || ""} ${i.title || ""}`,
        url: `/internships/posting/${i.id}`,
        category: "internship",
        metadata: { company: i.company, deadline: i.application_deadline, apply_url: i.apply_url },
        indexed_at: new Date().toISOString(),
      }));

      for (let i = 0; i < rows.length; i += 500) {
        await sb.from("search_index").upsert(rows.slice(i, i + 500), { onConflict: "source_type,source_id" });
      }
      results.internships = { indexed: rows.length, errors: 0 };
    }
  } catch {
    results.internships = { indexed: 0, errors: 1 };
  }

  // 4. INDEX DEALS
  try {
    const { data: deals } = await sb
      .from("tech_deals")
      .select("id, product_name, brand, category, retailer, price_current, price_list, discount_pct, image_url, product_url")
      .gt("price_current", 0);

    if (deals?.length) {
      const rows = deals.map((d) => ({
        source_type: "deal",
        source_id: d.id,
        title: d.product_name,
        description: `${d.brand || ""} ${d.retailer || ""} $${d.price_current}`,
        keywords: `deal discount ${d.category || ""} ${d.brand || ""} ${d.retailer || ""} technology`,
        url: d.product_url || "/deals",
        category: d.category,
        image_url: d.image_url,
        metadata: { price: d.price_current, list_price: d.price_list, discount: d.discount_pct, retailer: d.retailer },
        indexed_at: new Date().toISOString(),
      }));

      for (let i = 0; i < rows.length; i += 500) {
        await sb.from("search_index").upsert(rows.slice(i, i + 500), { onConflict: "source_type,source_id" });
      }
      results.deals = { indexed: rows.length, errors: 0 };
    }
  } catch {
    results.deals = { indexed: 0, errors: 1 };
  }

  // 5. INDEX TRAVEL
  try {
    const { data: travel } = await sb
      .from("travel_entities")
      .select("id, name, entity_type, description, image_url");

    if (travel?.length) {
      const rows = travel.map((t) => ({
        source_type: "travel",
        source_id: t.id,
        title: t.name,
        description: t.description?.substring(0, 500) || "",
        keywords: `travel destination ${t.entity_type || ""} vacation trip`,
        url: "/travel",
        category: t.entity_type,
        image_url: t.image_url,
        indexed_at: new Date().toISOString(),
      }));

      for (let i = 0; i < rows.length; i += 500) {
        await sb.from("search_index").upsert(rows.slice(i, i + 500), { onConflict: "source_type,source_id" });
      }
      results.travel = { indexed: rows.length, errors: 0 };
    }
  } catch {
    results.travel = { indexed: 0, errors: 1 };
  }

  // 6. INDEX STATIC PAGES (tools, calculators, guides)
  const staticPages = [
    // Tools
    ...["pdf-merge","pdf-split","pdf-compress","image-resize","image-crop","image-convert","json-formatter","qr-generator","color-picker","password-gen","base64","regex-tester","markdown-preview","csv-json","diff-checker","cron-builder","url-encode","uuid-generator","css-gradient","box-shadow","favicon","case-converter","text-counter","find-replace","lorem-ipsum","slug-generator","pomodoro","stopwatch","world-clock","checklist","notes","aspect-ratio","remove-bg","passport-photo","svg-to-png","screenshot-mockup","html-to-markdown","text-diff","image-to-pdf","image-compress","image-watermark","image-collage","pdf-rotate","pdf-reorder","pdf-to-image","pdf-to-text","pdf-watermark"].map(s => ({
      source_type: "tool", source_id: `tool-${s}`, title: s.split("-").map(w => w === "pdf" || w === "json" || w === "csv" || w === "qr" || w === "css" || w === "svg" || w === "url" || w === "uuid" || w === "html" ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
      description: "Free browser-based tool. No uploads, no signups.", keywords: `tool utility free online ${s.replace(/-/g, " ")}`, url: `/tools/${s}`, category: "tool",
    })),
    // Calculators
    ...["length","weight","volume","temperature","speed","area","loan","home-loan","compound-interest","tip","salary","discount","roi","bmi","calorie","body-fat","heart-rate","water-intake","percentage","fraction","scientific","prime","gcd-lcm","pressure","energy","force","data-storage","number-base","color","age","cooking","recipe-scaler","fuel","shoe-size","paper-size","time-converter"].map(s => ({
      source_type: "calculator", source_id: `calc-${s}`, title: s.split("-").map(w => w === "bmi" || w === "roi" || w === "gcd" || w === "lcm" ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)).join(" ") + " Calculator",
      description: "Free online calculator.", keywords: `calculator math convert ${s.replace(/-/g, " ")}`, url: `/calc/${s}`, category: "calculator",
    })),
    // Life guides
    ...["documents","newcomers","money","family","parents","emergency","nre-nro","immigration","taxes","driving","banking","credit-cards","schools","healthcare","festivals","housing","insurance","utilities","tipping","cultural-differences","remittance","us-holidays","pets","shopping"].map(s => ({
      source_type: "guide", source_id: `life-${s}`, title: s.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") + " Guide",
      description: "Life in America practical guide for Indian-Americans.", keywords: `guide life america india ${s.replace(/-/g, " ")} NRI immigrant`, url: `/life/${s}`, category: "guide",
    })),
  ].map(p => ({ ...p, indexed_at: new Date().toISOString() }));

  try {
    for (let i = 0; i < staticPages.length; i += 500) {
      await sb.from("search_index").upsert(staticPages.slice(i, i + 500), { onConflict: "source_type,source_id" });
    }
    results.static_pages = { indexed: staticPages.length, errors: 0 };
  } catch {
    results.static_pages = { indexed: 0, errors: 1 };
  }

  // Count total
  const { count } = await sb.from("search_index").select("*", { count: "exact", head: true });

  return NextResponse.json({
    message: "Search index rebuilt",
    results,
    total_indexed: count,
    indexed_at: new Date().toISOString(),
  });
}

/**
 * GET /api/v1/search-index
 * Returns index stats.
 */
export async function GET() {
  const sb = getSupabaseAdmin();
  const { count } = await sb.from("search_index").select("*", { count: "exact", head: true });

  // Count by source type
  const types = ["event", "classified", "internship", "deal", "travel", "tool", "calculator", "guide"];
  const stats: Record<string, number> = {};
  for (const t of types) {
    const { count: c } = await sb.from("search_index").select("*", { count: "exact", head: true }).eq("source_type", t);
    stats[t] = c ?? 0;
  }

  return NextResponse.json({ total: count, by_type: stats });
}
