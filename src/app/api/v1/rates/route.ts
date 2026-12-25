import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/v1/rates
 * Returns indicative exchange rate information.
 * Query params: base (default USD), quote (default INR)
 *
 * Note: This provides educational reference only, not live trading rates.
 * No transfer or transaction is offered.
 */
export async function GET(request: NextRequest) {
  const base = (request.nextUrl.searchParams.get("base") || "USD").toUpperCase();
  const quote = (request.nextUrl.searchParams.get("quote") || "INR").toUpperCase();

  // For now, return a reference-only response
  // In production, this would fetch from an authorized rate feed
  const referenceRates: Record<string, number> = {
    "USD-INR": 83.5,
    "USD-GBP": 0.79,
    "USD-EUR": 0.92,
    "USD-CAD": 1.36,
    "USD-AUD": 1.53,
    "USD-AED": 3.67,
    "USD-SGD": 1.34,
  };

  const pair = `${base}-${quote}`;
  const rate = referenceRates[pair];

  if (!rate) {
    return NextResponse.json({
      data: null,
      meta: { requestId: crypto.randomUUID(), asOf: new Date().toISOString() },
      error: {
        code: "UNSUPPORTED_PAIR",
        message: `Exchange rate for ${base}/${quote} is not available. Supported: ${Object.keys(referenceRates).join(", ")}`,
      },
    }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      base,
      quote,
      value: rate,
      source: "Reference rate (not for transactions)",
      observedAt: new Date().toISOString(),
      stale: true, // Always marked stale since these are reference rates
      disclaimer: "Indicative reference rate only. Actual transfer rates vary by provider, amount, and payment method. Jayoti does not process transfers.",
    },
    meta: {
      requestId: crypto.randomUUID(),
      asOf: new Date().toISOString(),
    },
    error: null,
  }, {
    headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" },
  });
}
