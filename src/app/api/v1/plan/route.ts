import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/v1/plan
 * Generate a draft travel itinerary.
 * Body: { destination, dates: { start, end }, pace, interests[], diet?, budget? }
 * No account required.
 */
export async function POST(request: NextRequest) {
  let body: {
    destination: string;
    cities?: string[];
    dates?: { start: string; end: string };
    days?: number;
    pace?: string;
    interests?: string[];
    diet?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { data: null, error: { code: "INVALID_JSON", message: "Invalid JSON body" } },
      { status: 400 }
    );
  }

  if (!body.destination) {
    return NextResponse.json(
      { data: null, error: { code: "MISSING_DESTINATION", message: "destination is required" } },
      { status: 422 }
    );
  }

  // Calculate days
  let days = body.days || 0;
  if (body.dates?.start && body.dates?.end) {
    days = Math.max(1, Math.ceil((new Date(body.dates.end).getTime() - new Date(body.dates.start).getTime()) / 86400000) + 1);
  }

  if (days < 1 || days > 14) {
    return NextResponse.json(
      { data: null, error: { code: "INVALID_DAYS", message: "Trip must be 1-14 days" } },
      { status: 422 }
    );
  }

  const pace = body.pace || "Moderate";
  const interests = body.interests || [];
  const diet = body.diet || "No preference";
  const cities = body.cities || [body.destination];
  const cityCount = cities.length;
  const daysPerCity = Math.max(1, Math.floor(days / cityCount));

  // Generate itinerary
  const itinerary = [];
  for (let d = 1; d <= days; d++) {
    const cityIdx = Math.min(Math.floor((d - 1) / daysPerCity), cityCount - 1);
    const city = cities[cityIdx];
    const isTravel = d > 1 && (d - 1) % daysPerCity === 0 && cityIdx > 0;

    const activities = [];

    if (d === 1) {
      activities.push({ time: "Morning", activity: `Arrive in ${city}. Check into accommodation.`, duration: "2-3 hrs" });
      activities.push({ time: "Afternoon", activity: `Explore the ${city} neighborhood.`, duration: "2 hrs" });
      activities.push({ time: "Evening", activity: diet !== "No preference" ? `Find ${diet.toLowerCase()} dining.` : "Try local cuisine.", duration: "2 hrs" });
    } else if (isTravel) {
      activities.push({ time: "Morning", activity: `Travel from ${cities[cityIdx - 1]} to ${city}`, duration: "3-5 hrs" });
      activities.push({ time: "Afternoon", activity: `Check in and explore ${city}`, duration: "2 hrs" });
      activities.push({ time: "Evening", activity: "Dinner and rest", duration: "2 hrs" });
    } else {
      const morning = interests.includes("Culture & History")
        ? `Visit cultural sites in ${city}`
        : interests.includes("Nature & Outdoors")
        ? `Morning nature activity near ${city}`
        : `Explore popular attractions in ${city}`;
      activities.push({ time: "Morning", activity: morning, duration: pace === "Active" ? "3-4 hrs" : "2-3 hrs" });
      activities.push({
        time: "Afternoon",
        activity: pace === "Relaxed" ? "Free time. Rest and recharge." : `Continue exploring ${city}`,
        duration: "2-3 hrs",
      });
      activities.push({
        time: "Evening",
        activity: d === days ? "Pack and farewell dinner" : "Dinner and evening exploration",
        duration: "2 hrs",
      });
    }

    itinerary.push({
      day: d,
      title: isTravel ? `Travel to ${city}` : d === 1 ? `Arrival in ${city}` : d === days ? `Final day in ${city}` : `${city} — Day ${d}`,
      activities,
    });
  }

  return NextResponse.json({
    data: {
      destination: body.destination,
      cities,
      days,
      pace,
      interests,
      diet,
      itinerary,
      assumptions: [
        "Times are estimates — verify opening hours and transport schedules.",
        "No booking or availability is guaranteed.",
        "Dietary suggestions are general — always confirm with restaurants.",
      ],
    },
    meta: {
      requestId: crypto.randomUUID(),
      asOf: new Date().toISOString(),
    },
    error: null,
  });
}
