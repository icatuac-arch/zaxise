import { NextResponse } from "next/server";
import { getAllFactsBundled } from "@/lib/facts/all-facts-loader";

export async function GET() {
  const allFacts = getAllFactsBundled();
  // Use US Pacific time for "today" so the fact matches the user's day
  const now = new Date();
  const ptStr = now.toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" });
  const [m, d, y] = ptStr.split("/");
  const dateStr = `${y}-${m}-${d}`;
  let hash = 5381;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) + hash + dateStr.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(hash) % allFacts.length;
  return NextResponse.json({ date: dateStr, fact: allFacts[idx] });
}
