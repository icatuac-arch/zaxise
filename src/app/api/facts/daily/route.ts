import { NextRequest, NextResponse } from "next/server";
import { getAllFactsBundled } from "@/lib/facts/all-facts-loader";

/**
 * Deterministic integer hash of a string (djb2 variant).
 */
function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i);
    hash |= 0; // Keep it 32-bit signed
  }
  return Math.abs(hash);
}

/**
 * Picks 5 facts from 5 different categories for a given date string.
 * The selection is fully deterministic — same date always yields the same 5 facts.
 */
function getDailyFacts(dateStr: string) {
  const allFacts = getAllFactsBundled();

  // Build a category → facts map
  const byCategory: Record<string, typeof allFacts> = {};
  for (const fact of allFacts) {
    if (!byCategory[fact.category]) byCategory[fact.category] = [];
    byCategory[fact.category].push(fact);
  }

  const availableCategories = Object.keys(byCategory).filter(
    (c) => byCategory[c].length > 0
  );

  // Pick 5 distinct categories using the date hash + a per-slot seed
  const selectedCategories: string[] = [];
  const categoryCopy = [...availableCategories];

  for (let slot = 0; slot < 5 && categoryCopy.length > 0; slot++) {
    const seed = hashString(`${dateStr}-cat-${slot}`);
    const idx = seed % categoryCopy.length;
    selectedCategories.push(categoryCopy[idx]);
    categoryCopy.splice(idx, 1);
  }

  // For each chosen category, pick one fact deterministically
  const facts = selectedCategories.map((category, slot) => {
    const pool = byCategory[category];
    const seed = hashString(`${dateStr}-fact-${slot}-${category}`);
    return pool[seed % pool.length];
  });

  return facts;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  // Accept a ?date=YYYY-MM-DD param; defaults to today (UTC)
  const dateParam = searchParams.get("date");

  let dateStr: string;
  if (dateParam) {
    // Validate format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      return NextResponse.json(
        { error: { code: "INVALID_DATE", message: "date must be YYYY-MM-DD format" } },
        { status: 400 }
      );
    }
    // Validate it parses to a real date (rejects 2024-02-30, etc.)
    const parsed = new Date(dateParam + "T00:00:00Z");
    if (isNaN(parsed.getTime())) {
      return NextResponse.json(
        { error: { code: "INVALID_DATE", message: "date is not a valid calendar date" } },
        { status: 400 }
      );
    }
    // JS Date auto-corrects invalid dates (Feb 30 → Mar 2). Verify roundtrip.
    const roundtrip = `${parsed.getUTCFullYear()}-${String(parsed.getUTCMonth() + 1).padStart(2, "0")}-${String(parsed.getUTCDate()).padStart(2, "0")}`;
    if (roundtrip !== dateParam) {
      return NextResponse.json(
        { error: { code: "INVALID_DATE", message: `${dateParam} is not a valid calendar date (did you mean ${roundtrip}?)` } },
        { status: 400 }
      );
    }
    // Reject future dates (more than 1 day ahead UTC to allow timezone slack)
    const tomorrow = new Date();
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    tomorrow.setUTCHours(23, 59, 59, 999);
    if (parsed > tomorrow) {
      return NextResponse.json(
        { error: { code: "FUTURE_DATE", message: "date cannot be in the future" } },
        { status: 400 }
      );
    }
    dateStr = dateParam;
  } else {
    const now = new Date();
    const ptStr = now.toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" });
    const [m, d, y] = ptStr.split("/");
    dateStr = `${y}-${m}-${d}`;
  }

  const facts = getDailyFacts(dateStr);

  return NextResponse.json({ date: dateStr, facts });
}
