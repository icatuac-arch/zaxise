import { NextRequest, NextResponse } from "next/server";
import { validateApiKey } from "@/lib/auth";
import fs from "fs";
import path from "path";

/**
 * POST /api/facts/ingest
 * Ingest a batch of facts into the library.
 * Requires x-api-key header.
 * Body: { facts: [{ id, category, text, source: { name, url? }, tags, difficulty }] }
 */
export async function POST(request: NextRequest) {
  // Auth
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

  const factsDir = path.join(process.cwd(), "content/facts");
  const accepted: string[] = [];
  const rejected: { id: string; reason: string }[] = [];

  // Group facts by category
  const byCategory: Record<string, any[]> = {};

  for (const fact of body.facts) {
    // Validate required fields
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

    // Normalize
    const normalized = {
      id: fact.id,
      category: fact.category,
      text: fact.text,
      source: {
        name: fact.source?.name || "Unknown",
        url: fact.source?.url || "",
      },
      tags: Array.isArray(fact.tags) ? fact.tags : [fact.category.toLowerCase()],
      difficulty: ["easy", "medium", "hard"].includes(fact.difficulty) ? fact.difficulty : "medium",
      publishedAt: fact.publishedAt || new Date().toISOString(),
    };

    const catKey = fact.category
      .toLowerCase()
      .replace(/&/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    if (!byCategory[catKey]) byCategory[catKey] = [];
    byCategory[catKey].push(normalized);
    accepted.push(fact.id);
  }

  // Write to category files (append or create)
  for (const [catKey, facts] of Object.entries(byCategory)) {
    const filePath = path.join(factsDir, `${catKey}.json`);

    let existing: any[] = [];
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf-8");
        existing = JSON.parse(raw);
        if (!Array.isArray(existing)) existing = [existing];
      }
    } catch {}

    // Dedupe by id
    const existingIds = new Set(existing.map((f: any) => f.id));
    const newFacts = facts.filter((f) => !existingIds.has(f.id));

    if (newFacts.length > 0) {
      const merged = [...existing, ...newFacts];
      fs.writeFileSync(filePath, JSON.stringify(merged, null, 2));
    }
  }

  return NextResponse.json({
    accepted: accepted.length,
    rejected: rejected.length,
    rejections: rejected.length > 0 ? rejected.slice(0, 20) : undefined,
    categories: Object.keys(byCategory),
  });
}

/**
 * GET /api/facts/ingest
 * Returns list of category files and counts for deduplication.
 */
export async function GET(request: NextRequest) {
  const auth = await validateApiKey(request);
  if (!auth.valid) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const factsDir = path.join(process.cwd(), "content/facts");
  const files = fs.readdirSync(factsDir).filter((f) => f.endsWith(".json"));

  const categories: Record<string, number> = {};
  let total = 0;

  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(factsDir, file), "utf-8");
      const data = JSON.parse(raw);
      const count = Array.isArray(data) ? data.length : 1;
      categories[file.replace(".json", "")] = count;
      total += count;
    } catch {}
  }

  return NextResponse.json({
    total,
    categories,
    files: files.length,
    note: "source.url is optional — name-only is acceptable. Category names from filenames (kebab-case).",
  });
}
