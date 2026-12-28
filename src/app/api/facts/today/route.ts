import { NextResponse } from "next/server";
import { getAllFactsBundled } from "@/lib/facts/all-facts-loader";

export async function GET() {
  const allFacts = getAllFactsBundled();
  const today = new Date();
  const dateStr = `${today.getUTCFullYear()}-${String(today.getUTCMonth() + 1).padStart(2, "0")}-${String(today.getUTCDate()).padStart(2, "0")}`;
  let hash = 5381;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) + hash + dateStr.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(hash) % allFacts.length;
  return NextResponse.json({ date: dateStr, fact: allFacts[idx] });
}
