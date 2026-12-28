import { NextResponse } from "next/server";
import { getAllFactsBundled } from "@/lib/facts/all-facts-loader";
import { randomInt } from "crypto";

export async function GET() {
  const allFacts = getAllFactsBundled();
  const fact = allFacts[randomInt(allFacts.length)];
  return NextResponse.json({ fact }, { headers: { "Cache-Control": "no-store" } });
}
