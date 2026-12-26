import { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import { MapPin, ArrowLeft } from "lucide-react";
import { canonicalizeLocation } from "@/lib/internships-extractors";

export const metadata: Metadata = {
  title: "Internships by City",
  description: "Browse internship opportunities by city. Find positions in New York, Houston, San Francisco, and more.",
};

interface CityEntry {
  canonical: string;
  slug: string;
  state: string;
  count: number;
  companies: number;
}

async function LocationsContent() {
  await connection();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  const supabase = createClient(url, key);
  const today = new Date().toISOString().split("T")[0];

  const { data } = await supabase
    .from("internships")
    .select("location,company")
    .is("retired_at", null)
    .or(`application_deadline.is.null,application_deadline.gte.${today}`);

  const postings = data || [];

  // Group by canonical location
  const cityMap = new Map<string, { canonical: string; slug: string; state: string; companies: Set<string> }>();
  let multipleCount = 0;
  let remoteCount = 0;
  const multipleCompanies = new Set<string>();
  const remoteCompanies = new Set<string>();

  for (const p of postings) {
    const cl = canonicalizeLocation(p.location);

    if (cl.bucket === "multiple") {
      multipleCount++;
      multipleCompanies.add(p.company);
    } else if (cl.bucket === "remote") {
      remoteCount++;
      remoteCompanies.add(p.company);
    } else if (cl.bucket === "city" && cl.slug) {
      const existing = cityMap.get(cl.slug);
      if (existing) {
        existing.companies.add(p.company);
      } else {
        // Extract state from canonical "City, ST"
        const parts = cl.canonical.split(", ");
        const state = parts.length >= 2 ? parts[parts.length - 1] : "";
        cityMap.set(cl.slug, { canonical: cl.canonical, slug: cl.slug, state, companies: new Set([p.company]) });
      }
    }
  }

  // Build cities list with counts >= 3
  const cities: CityEntry[] = [];
  for (const [slug, info] of cityMap) {
    const count = postings.filter(p => canonicalizeLocation(p.location).slug === slug).length;
    if (count >= 3) {
      cities.push({ canonical: info.canonical, slug, state: info.state, count, companies: info.companies.size });
    }
  }

  // Group by state, sort by count within each state
  const byState = new Map<string, CityEntry[]>();
  for (const city of cities) {
    const existing = byState.get(city.state);
    if (existing) existing.push(city);
    else byState.set(city.state, [city]);
  }

  // Sort states alphabetically, cities within each state by count descending
  const sortedStates = Array.from(byState.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  for (const [, stateCities] of sortedStates) {
    stateCities.sort((a, b) => b.count - a.count);
  }

  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Back link */}
        <Link href="/internships" className="inline-flex items-center gap-1.5 text-sm font-medium mb-6 transition-colors hover:opacity-80" style={{ color: "var(--primary)" }}>
          <ArrowLeft className="h-4 w-4" />All Internships
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: "var(--tint)" }}>
              <MapPin className="h-5 w-5" style={{ color: "var(--primary)" }} />
            </div>
            <h1 className="text-3xl font-extrabold" style={{ color: "var(--ink)" }}>Internships by City</h1>
          </div>
          <p style={{ color: "var(--muted)" }}>
            {cities.length} cities with 3+ internship postings
          </p>
        </div>

        {/* Cities by state */}
        <div className="space-y-6">
          {sortedStates.map(([state, stateCities]) => (
            <div key={state}>
              <h2 className="text-sm font-bold uppercase tracking-wider mb-3" style={{ color: "var(--muted)" }}>{state}</h2>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {stateCities.map((city) => (
                  <Link
                    key={city.slug}
                    href={`/internships/location/${city.slug}`}
                    className="flex items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 transition-all hover:shadow-md hover:border-[var(--primary)]"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <span className="text-sm font-semibold" style={{ color: "var(--ink)" }}>{city.canonical}</span>
                    <span className="text-xs" style={{ color: "var(--muted)" }}>
                      {`${city.count} ${city.count !== 1 ? "internships" : "internship"} · ${city.companies} ${city.companies !== 1 ? "companies" : "company"}`}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Buckets */}
        <div className="mt-8 border-t pt-6" style={{ borderColor: "var(--line)" }}>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {multipleCount > 0 && (
              <Link
                href="/internships/location/multiple-locations"
                className="flex items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 transition-all hover:shadow-md hover:border-[var(--primary)]"
                style={{ borderColor: "var(--line)" }}
              >
                <span className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Multiple Locations</span>
                <span className="text-xs" style={{ color: "var(--muted)" }}>
                  {`${multipleCount} ${multipleCount !== 1 ? "internships" : "internship"}`}
                </span>
              </Link>
            )}
            {remoteCount > 0 && (
              <Link
                href="/internships/location/remote"
                className="flex items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 transition-all hover:shadow-md hover:border-[var(--primary)]"
                style={{ borderColor: "var(--line)" }}
              >
                <span className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Remote</span>
                <span className="text-xs" style={{ color: "var(--muted)" }}>
                  {`${remoteCount} ${remoteCount !== 1 ? "internships" : "internship"}`}
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LocationsPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-muted">Loading locations...</div>}>
      <LocationsContent />
    </Suspense>
  );
}
