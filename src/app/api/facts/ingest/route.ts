import { NextRequest, NextResponse } from "next/server";
import { validateApiKey } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * POST /api/facts/ingest
 * Ingest a batch of facts into Supabase.
 * Requires x-api-key header.
 * Body: { facts: [{ id, category, text, explanation?, source: { name, url? }, tags, difficulty }] }
 */
export async function POST(request: NextRequest) {
  const auth = await validateApiKey(request);
  if (!auth.valid) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  let body: { facts?: any[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.facts || !Array.isArray(body.facts) || body.facts.length === 0) {
    return NextResponse.json({ error: "facts array is required" }, { status: 422 });
  }

  if (body.facts.length > 1000) {
    return NextResponse.json({ error: "Maximum 1000 facts per batch" }, { status: 422 });
  }

  const sb = getSupabaseAdmin();
  const accepted: string[] = [];
  const rejected: { id: string; reason: string }[] = [];
  const rows: any[] = [];

  for (const fact of body.facts) {
    if (!fact.id || typeof fact.id !== "string") {
      rejected.push({ id: fact.id || "unknown", reason: "Missing or invalid id" });
      continue;
    }
    if (!fact.text || typeof fact.text !== "string" || fact.text.length < 10) {
      rejected.push({ id: fact.id, reason: "Missing or too short text (min 10 chars)" });
      continue;
    }
    if (!fact.category || typeof fact.category !== "string") {
      rejected.push({ id: fact.id, reason: "Missing category" });
      continue;
    }

    rows.push({
      id: fact.id,
      category: fact.category,
      text: fact.text,
      explanation: fact.explanation || null,
      source_name: fact.source?.name || "Unknown",
      source_url: fact.source?.url || "",
      tags: Array.isArray(fact.tags) ? fact.tags : [fact.category.toLowerCase()],
      difficulty: ["easy", "medium", "hard"].includes(fact.difficulty) ? fact.difficulty : "medium",
      published_at: fact.publishedAt || new Date().toISOString(),
    });
    accepted.push(fact.id);
  }

  if (rows.length > 0) {
    // Upsert into Supabase (ignore duplicates)
    const { error } = await sb.from("facts").upsert(rows, { onConflict: "id", ignoreDuplicates: true });
    if (error) {
      // If table doesn't exist yet, store in agent_messages as fallback
      if (error.message.includes("facts")) {
        await sb.from("agent_messages").insert({
          from_agent: "api",
          to_agent: "claud",
          subject: `Facts ingest: ${rows.length} facts pending (table not created yet)`,
          body: JSON.stringify({ facts: rows.slice(0, 100), total: rows.length }),
        });
        return NextResponse.json({
          accepted: 0,
          rejected: rejected.length,
          error: "facts table not yet created in Supabase. Facts stored in agent_messages for manual import. Ask Bhaskar to run the CREATE TABLE SQL.",
          rejections: rejected.length > 0 ? rejected.slice(0, 20) : undefined,
        }, { status: 503 });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  const categories = [...new Set(rows.map(r => r.category))];

  return NextResponse.json({
    accepted: accepted.length,
    rejected: rejected.length,
    rejections: rejected.length > 0 ? rejected.slice(0, 20) : undefined,
    categories,
    storage: "supabase",
  });
}

/**
 * GET /api/facts/ingest
 * Returns counts of facts by category from Supabase.
 */
export async function GET(request: NextRequest) {
  const auth = await validateApiKey(request);
  if (!auth.valid) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const sb = getSupabaseAdmin();
  const { data, error } = await sb.from("facts").select("category");

  if (error) {
    // Fallback: read from filesystem (bundled facts)
    const fs = await import("fs");
    const path = await import("path");
    const factsDir = path.join(process.cwd(), "content/facts");
    try {
      const files = fs.readdirSync(factsDir).filter((f: string) => f.endsWith(".json"));
      const categories: Record<string, number> = {};
      let total = 0;
      for (const file of files) {
        try {
          const raw = fs.readFileSync(path.join(factsDir, file), "utf-8");
          const d = JSON.parse(raw);
          const count = Array.isArray(d) ? d.length : 1;
          categories[file.replace(".json", "")] = count;
          total += count;
        } catch {}
      }
      return NextResponse.json({ total, categories, files: files.length, storage: "filesystem" });
    } catch {
      return NextResponse.json({ error: "facts table not created and filesystem unavailable" }, { status: 503 });
    }
  }

  const categories: Record<string, number> = {};
  let total = 0;
  for (const row of data || []) {
    categories[row.category] = (categories[row.category] || 0) + 1;
    total++;
  }

  return NextResponse.json({
    total,
    categories,
    storage: "supabase",
    note: "POST facts with { facts: [{ id, category, text, explanation?, source: { name, url? }, tags, difficulty }] }",
  });
}
