import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/v1/events
 * Proxy to IndianPrograms event feed.
 * Query params: metro, from, to, category, cursor, limit
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const metro = searchParams.get("metro");
  const category = searchParams.get("category");
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);

  // For now, return a structured response indicating events come from IndianPrograms
  // Once the IndianPrograms API feed is authorized, this will proxy real data
  return NextResponse.json(
    {
      data: [],
      meta: {
        requestId: crypto.randomUUID(),
        asOf: new Date().toISOString(),
        source: "indianprograms.com",
        note: "Event data is sourced from IndianPrograms. Browse events at indianprograms.com.",
        metro,
        category,
        limit,
      },
      error: null,
    },
    {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    }
  );
}
