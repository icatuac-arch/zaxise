"use client";

import { useState } from "react";
import Link from "next/link";

const DESTINATIONS = [
  { id: "india", label: "India", popular: ["Delhi", "Mumbai", "Bangalore", "Jaipur", "Goa", "Kerala"] },
  { id: "japan", label: "Japan", popular: ["Tokyo", "Kyoto", "Osaka", "Hiroshima"] },
  { id: "italy", label: "Italy", popular: ["Rome", "Florence", "Venice", "Amalfi"] },
  { id: "thailand", label: "Thailand", popular: ["Bangkok", "Chiang Mai", "Phuket", "Krabi"] },
  { id: "uk", label: "United Kingdom", popular: ["London", "Edinburgh", "Oxford", "Bath"] },
  { id: "france", label: "France", popular: ["Paris", "Nice", "Lyon", "Bordeaux"] },
  { id: "usa-weekend", label: "US Weekend Escape", popular: ["Yosemite", "Grand Canyon", "Napa Valley", "Sedona"] },
  { id: "dubai", label: "UAE / Dubai", popular: ["Dubai", "Abu Dhabi"] },
  { id: "singapore", label: "Singapore", popular: ["Marina Bay", "Sentosa", "Orchard Road"] },
  { id: "mexico", label: "Mexico", popular: ["Cancun", "Mexico City", "Tulum", "Oaxaca"] },
];

const PACE_OPTIONS = ["Relaxed", "Moderate", "Active"];
const INTEREST_OPTIONS = ["Culture & History", "Food & Dining", "Nature & Outdoors", "Shopping", "Temples & Spiritual", "Family Activities", "Adventure", "Photography"];
const DIET_OPTIONS = ["No preference", "Vegetarian", "Vegan", "Jain", "Halal"];

interface ItineraryDay {
  day: number;
  title: string;
  activities: { time: string; activity: string; duration: string; tip?: string }[];
}

function generateItinerary(dest: string, cities: string[], days: number, pace: string, interests: string[], diet: string): ItineraryDay[] {
  const result: ItineraryDay[] = [];
  const cityCount = cities.length || 1;
  const daysPerCity = Math.max(1, Math.floor(days / cityCount));

  for (let d = 1; d <= days; d++) {
    const cityIdx = Math.min(Math.floor((d - 1) / daysPerCity), cityCount - 1);
    const city = cities[cityIdx] || dest;
    const isTravel = d > 1 && (d - 1) % daysPerCity === 0 && cityIdx > 0;
    const isRelaxed = pace === "Relaxed";
    const isActive = pace === "Active";

    const activities: { time: string; activity: string; duration: string; tip?: string }[] = [];

    if (d === 1) {
      activities.push({ time: "Morning", activity: `Arrive in ${city}. Check into accommodation.`, duration: "2-3 hrs", tip: "Keep copies of important documents accessible" });
      activities.push({ time: "Afternoon", activity: `Explore the ${city} neighborhood. Get oriented.`, duration: "2 hrs" });
      if (diet !== "No preference") {
        activities.push({ time: "Evening", activity: `Find ${diet.toLowerCase()} dining options nearby. Research local restaurants.`, duration: "2 hrs", tip: `Search for "${diet.toLowerCase()} restaurant ${city}" for options` });
      } else {
        activities.push({ time: "Evening", activity: `Try local cuisine. Walk around the area.`, duration: "2 hrs" });
      }
    } else if (isTravel) {
      activities.push({ time: "Morning", activity: `Travel from ${cities[cityIdx - 1]} to ${city}`, duration: "3-5 hrs", tip: "Book transport in advance during peak season" });
      activities.push({ time: "Afternoon", activity: `Check in and explore ${city} area`, duration: "2 hrs" });
      activities.push({ time: "Evening", activity: `Dinner and rest`, duration: "2 hrs" });
    } else {
      const morning = interests.includes("Culture & History")
        ? `Visit cultural sites and museums in ${city}`
        : interests.includes("Nature & Outdoors")
        ? `Morning hike or nature walk near ${city}`
        : interests.includes("Temples & Spiritual")
        ? `Visit temples and spiritual sites in ${city}`
        : `Explore popular attractions in ${city}`;

      activities.push({ time: "Morning", activity: morning, duration: isActive ? "3-4 hrs" : "2-3 hrs" });

      if (!isRelaxed) {
        const afternoon = interests.includes("Shopping")
          ? `Shopping and local markets in ${city}`
          : interests.includes("Food & Dining")
          ? `Food tour or cooking class`
          : interests.includes("Photography")
          ? `Photography walk — golden hour spots`
          : `Explore more of ${city}`;
        activities.push({ time: "Afternoon", activity: afternoon, duration: "2-3 hrs" });
      } else {
        activities.push({ time: "Afternoon", activity: "Free time. Rest and recharge.", duration: "2-3 hrs" });
      }

      if (interests.includes("Adventure") && isActive) {
        activities.push({ time: "Late afternoon", activity: `Adventure activity (check local options)`, duration: "2 hrs", tip: "Book in advance, check safety reviews" });
      }

      activities.push({ time: "Evening", activity: d === days ? "Pack, farewell dinner, prepare for departure" : "Dinner and evening exploration", duration: "2 hrs" });
    }

    result.push({ day: d, title: isTravel ? `Travel to ${city}` : d === 1 ? `Arrival in ${city}` : d === days ? `Final day in ${city}` : `${city} — Day ${d}`, activities });
  }

  return result;
}

export default function TravelPlannerPage() {
  const [step, setStep] = useState(0);
  const [destination, setDestination] = useState("");
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [pace, setPace] = useState("Moderate");
  const [interests, setInterests] = useState<string[]>([]);
  const [diet, setDiet] = useState("No preference");
  const [itinerary, setItinerary] = useState<ItineraryDay[] | null>(null);

  const dest = DESTINATIONS.find((d) => d.id === destination);
  const days = startDate && endDate ? Math.max(1, Math.min(14, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000) + 1)) : 0;

  const handleGenerate = () => {
    if (!destination || days < 1 || days > 14) return;
    const result = generateItinerary(dest?.label || destination, selectedCities, days, pace, interests, diet);
    setItinerary(result);
    setStep(2);
  };

  const toggleInterest = (i: string) => {
    setInterests((prev) => prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]);
  };

  const toggleCity = (c: string) => {
    setSelectedCities((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/travel" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Travel
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Plan your trip
      </h1>
      <p className="mt-2 text-[16px]" style={{ color: "var(--muted)" }}>
        Get a draft itinerary in seconds. 1–14 day trips.
      </p>

      {step === 0 && (
        <div className="mt-8 space-y-6">
          {/* Destination */}
          <div>
            <label className="block text-[14px] font-[600] mb-2">Where are you going?</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DESTINATIONS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => { setDestination(d.id); setSelectedCities([]); }}
                  className="rounded-[12px] border px-4 py-3 text-left text-[14px] font-[500] transition-all"
                  style={{
                    borderColor: destination === d.id ? "var(--primary)" : "var(--line)",
                    background: destination === d.id ? "var(--tint)" : "var(--surface)",
                    color: destination === d.id ? "var(--primary)" : "var(--ink)",
                    fontWeight: destination === d.id ? 700 : 500,
                  }}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cities */}
          {dest && (
            <div>
              <label className="block text-[14px] font-[600] mb-2">Which cities? (optional)</label>
              <div className="flex flex-wrap gap-2">
                {dest.popular.map((c) => (
                  <button
                    key={c}
                    onClick={() => toggleCity(c)}
                    className="rounded-full px-3 py-1.5 text-[13px] transition-all"
                    style={{
                      border: `1px solid ${selectedCities.includes(c) ? "var(--primary)" : "var(--line)"}`,
                      background: selectedCities.includes(c) ? "var(--tint)" : "var(--surface)",
                      color: selectedCities.includes(c) ? "var(--primary)" : "var(--ink)",
                      fontWeight: selectedCities.includes(c) ? 700 : 500,
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[14px] font-[600] mb-1">Start date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border px-3 py-2.5 text-[14px] outline-none" style={{ borderColor: "var(--line)" }} />
            </div>
            <div>
              <label className="block text-[14px] font-[600] mb-1">End date</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border px-3 py-2.5 text-[14px] outline-none" style={{ borderColor: "var(--line)" }} />
            </div>
          </div>
          {days > 0 && days <= 14 && <p className="text-[13px]" style={{ color: "var(--primary)" }}>{days} day trip</p>}
          {days > 14 && <p className="text-[13px]" style={{ color: "#dc2626" }}>Maximum 14 days. Please shorten your trip.</p>}

          <button onClick={() => setStep(1)} disabled={!destination || days < 1 || days > 14}
            className="rounded-full px-6 py-3 text-[14px] font-[650] text-white disabled:opacity-50"
            style={{ background: "var(--primary)" }}>
            Next: Preferences →
          </button>
        </div>
      )}

      {step === 1 && (
        <div className="mt-8 space-y-6">
          {/* Pace */}
          <div>
            <label className="block text-[14px] font-[600] mb-2">Travel pace</label>
            <div className="flex gap-2">
              {PACE_OPTIONS.map((p) => (
                <button key={p} onClick={() => setPace(p)}
                  className="rounded-full px-4 py-2 text-[13px] transition-all"
                  style={{
                    border: `1px solid ${pace === p ? "var(--primary)" : "var(--line)"}`,
                    background: pace === p ? "var(--tint)" : "var(--surface)",
                    color: pace === p ? "var(--primary)" : "var(--ink)",
                    fontWeight: pace === p ? 700 : 500,
                  }}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div>
            <label className="block text-[14px] font-[600] mb-2">Interests (pick any)</label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((i) => (
                <button key={i} onClick={() => toggleInterest(i)}
                  className="rounded-full px-3 py-1.5 text-[13px] transition-all"
                  style={{
                    border: `1px solid ${interests.includes(i) ? "var(--primary)" : "var(--line)"}`,
                    background: interests.includes(i) ? "var(--tint)" : "var(--surface)",
                    color: interests.includes(i) ? "var(--primary)" : "var(--ink)",
                    fontWeight: interests.includes(i) ? 700 : 500,
                  }}>
                  {i}
                </button>
              ))}
            </div>
          </div>

          {/* Diet */}
          <div>
            <label className="block text-[14px] font-[600] mb-2">Dietary preference</label>
            <div className="flex flex-wrap gap-2">
              {DIET_OPTIONS.map((d) => (
                <button key={d} onClick={() => setDiet(d)}
                  className="rounded-full px-3 py-1.5 text-[13px] transition-all"
                  style={{
                    border: `1px solid ${diet === d ? "var(--primary)" : "var(--line)"}`,
                    background: diet === d ? "var(--tint)" : "var(--surface)",
                    color: diet === d ? "var(--primary)" : "var(--ink)",
                    fontWeight: diet === d ? 700 : 500,
                  }}>
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(0)} className="rounded-full border px-5 py-3 text-[14px] font-[600]" style={{ borderColor: "var(--line)" }}>
              ← Back
            </button>
            <button onClick={handleGenerate}
              className="rounded-full px-6 py-3 text-[14px] font-[650] text-white"
              style={{ background: "var(--primary)" }}>
              Generate itinerary →
            </button>
          </div>
        </div>
      )}

      {step === 2 && itinerary && (
        <div className="mt-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-[22px] font-[650]" style={{ letterSpacing: "-0.8px" }}>
                {dest?.label} · {days} days
              </h2>
              <p className="text-[13px]" style={{ color: "var(--muted)" }}>
                {pace} pace · {interests.join(", ") || "General"}{diet !== "No preference" ? ` · ${diet}` : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setStep(0); setItinerary(null); }}
                className="rounded-full border px-4 py-2 text-[12px] font-[600]" style={{ borderColor: "var(--line)" }}>
                Start over
              </button>
              <button onClick={() => window.print()}
                className="rounded-full px-4 py-2 text-[12px] font-[600] text-white" style={{ background: "var(--primary)" }}>
                Print
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {itinerary.map((day) => (
              <section key={day.day} className="rounded-[16px] border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-[800] text-white"
                    style={{ background: "var(--primary)" }}>{day.day}</span>
                  <h3 className="text-[17px] font-[650]">{day.title}</h3>
                </div>
                <div className="space-y-2">
                  {day.activities.map((a, i) => (
                    <div key={i} className="flex gap-3 py-1.5" style={{ borderTop: i > 0 ? "1px solid var(--line)" : undefined }}>
                      <span className="shrink-0 text-[12px] font-[600] w-[80px]" style={{ color: "var(--primary)" }}>{a.time}</span>
                      <div className="flex-1">
                        <p className="text-[14px]">{a.activity}</p>
                        <span className="text-[11px]" style={{ color: "var(--muted)" }}>{a.duration}</span>
                        {a.tip && <p className="mt-1 text-[12px] italic" style={{ color: "var(--muted)" }}>Tip: {a.tip}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <p className="mt-6 text-[12px]" style={{ color: "var(--muted)" }}>
            This is a suggested itinerary based on your preferences. Times are estimates — always verify opening hours,
            transport schedules and availability. Jayoti does not book travel or guarantee availability.
          </p>
        </div>
      )}
    </div>
  );
}
