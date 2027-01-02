import { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import { Briefcase, MapPin, Clock, ExternalLink, Calendar, DollarSign, ArrowLeft } from "lucide-react";
import { companyToSlug } from "@/lib/internships";
import { canonicalizeLocation } from "@/lib/internships-extractors";
import { notFound } from "next/navigation";

/* ---------- helpers (mirrored from InternshipsBoard) ---------- */

function formatDate(d: string | null): string {
  if (!d) return "";
  return new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function daysUntil(d: string | null): number | null {
  if (!d) return null;
  const diff = (new Date(d + "T23:59:59").getTime() - Date.now()) / 86400000;
  return Math.ceil(diff);
}

function DeadlineBadge({ deadline }: { deadline: string | null }) {
  const days = daysUntil(deadline);
  if (days === null || days < 0) return null;
  if (days === 0) {
    return <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white bg-red-600">Closes today</span>;
  }
  if (days <= 7) {
    return <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white" style={{ background: days <= 3 ? "#dc2626" : "#d97706" }}>Closes in {days} day{days !== 1 ? "s" : ""}</span>;
  }
  if (days <= 30) {
    return <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold bg-gray-100 text-gray-600">Closes {formatDate(deadline)}</span>;
  }
  return null;
}

const WORK_MODES: Record<string, string> = { onsite: "On-site", hybrid: "Hybrid", remote: "Remote" };
const WORK_MODE_COLORS: Record<string, string> = { onsite: "bg-blue-50 text-blue-700", hybrid: "bg-purple-50 text-purple-700", remote: "bg-green-50 text-green-700" };

/* ---------- metadata ---------- */

function slugToLocationName(slug: string): string {
  const parts = slug.split("-");
  if (parts.length >= 2) {
    const lastPart = parts[parts.length - 1].toUpperCase();
    if (lastPart.length === 2) {
      const cityParts = parts.slice(0, -1);
      return cityParts.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") + ", " + lastPart;
    }
  }
  if (slug === "multiple-locations") return "Multiple Locations";
  if (slug === "remote") return "Remote";
  return slug.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return { title: "Not Found" };
  }
  const name = slugToLocationName(slug);
  return {
    title: `Internships in ${name} — Jayoti`,
    description: `Browse internship opportunities in ${name}. Apply directly with verified links, updated daily.`,
    alternates: { canonical: `/internships/location/${slug}` },
  };
}

/** Sync check: slug must be a known bucket or end with a 2-letter state code */
function isPlausibleLocationSlug(slug: string): boolean {
  if (slug === "multiple-locations" || slug === "remote") return true;
  // Allow any slug with at least 2 chars (city names, city-state combos)
  return slug.length >= 2;
}

// At least one entry required by cacheComponents; others are dynamic at runtime
export function generateStaticParams() {
  return [
    { slug: "multiple-locations" },
    { slug: "remote" },
  ];
}

/* ---------- page ---------- */

async function LocationContent({ slug }: { slug: string }) {
  await connection();

  // Validate slug format: must be lowercase alphanumeric with hyphens only
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    notFound();
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return <div className="min-h-screen bg-paper"><div className="mx-auto max-w-7xl px-4 py-24 text-center"><p className="text-lg text-muted">Location page unavailable.</p></div></div>;

  const supabase = createClient(url, key);
  const today = new Date().toISOString().split("T")[0];

  const isBucket = slug === "multiple-locations" || slug === "remote";
  const cols = "id, title, company, location, vertical, work_mode, application_deadline, apply_url, description, first_seen_at, logo_url, pay, term";

  // Two-step fetch: first try targeted ilike for the city name, then canonicalize
  const slugParts = slug.split("-");
  // Remove 2-letter state code from end if present
  const stateCode = slugParts.length > 1 && /^[a-z]{2}$/.test(slugParts[slugParts.length - 1]) ? slugParts.pop() : null;
  const cityWords = slugParts.filter(w => w.length > 1);
  const cityName = cityWords.join(" ");

  let allPostings: any[] = [];
  if (isBucket) {
    // Bucket: need all postings
    const { data } = await supabase
      .from("internships")
      .select(cols)
      .is("retired_at", null)
      .or(`application_deadline.is.null,application_deadline.gte.${today}`)
      .order("application_deadline", { ascending: true, nullsFirst: false })
      .limit(2000);
    allPostings = data || [];
  } else {
    // Fetch all active internships and filter in JS (reliable across environments)
    const { data } = await supabase
      .from("internships")
      .select(cols)
      .is("retired_at", null)
      .order("first_seen_at", { ascending: false })
      .limit(3000);
    // Filter active + matching in JS
    allPostings = (data || []).filter(p =>
      (!p.application_deadline || p.application_deadline >= today)
    );
  }

  // Filter by slug match — try canonicalization first, fall back to direct text match
  let postings = allPostings.filter((p) => {
    if (!p.location) return false;
    try {
      const cl = canonicalizeLocation(p.location);
      return cl.slug === slug;
    } catch {
      return false;
    }
  });

  // If canonicalization found nothing, try direct text matching
  if (postings.length === 0 && cityName) {
    const cityLower = cityName.toLowerCase();
    const stateUpper = stateCode?.toUpperCase();
    postings = allPostings.filter((p) => {
      if (!p.location) return false;
      const loc = p.location.toLowerCase();
      const hasCity = loc.includes(cityLower);
      const hasState = !stateUpper || loc.includes(stateUpper.toLowerCase()) || loc.includes(`, ${stateUpper}`);
      return hasCity && hasState;
    });
  }

  // Sort: nearest deadline first, nulls last, then newest
  postings.sort((a, b) => {
    const dA = a.application_deadline;
    const dB = b.application_deadline;
    if (dA && dB) { const cmp = dA.localeCompare(dB); if (cmp !== 0) return cmp; }
    else if (dA && !dB) return -1;
    else if (!dA && dB) return 1;
    return (b.first_seen_at || "").localeCompare(a.first_seen_at || "");
  });

  // Determine the display name
  let locationName = "";
  if (postings.length > 0) {
    const cl = canonicalizeLocation(postings[0].location);
    locationName = cl.canonical;
  } else if (isBucket) {
    locationName = slug === "multiple-locations" ? "Multiple Locations" : "Remote";
  } else {
    // No postings for this slug — show empty state instead of 404 (PPR shell issue)
    const humanSlug = slug.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    return (
      <div className="min-h-screen" style={{ background: "var(--paper)" }}>
        <div className="mx-auto max-w-7xl px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-2" style={{ color: "var(--ink)" }}>No internships in {humanSlug}</h1>
          <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>We don&apos;t have internship listings for this location right now.</p>
          {/* Debug info — remove after fixing */}
          <p className="text-xs mt-4" style={{ color: "var(--muted)", opacity: 0.5 }}>
            debug: slug={slug} city={cityName} state={stateCode} allPostings={allPostings.length} isBucket={String(isBucket)}
          </p>
          <Link href="/internships" className="inline-block rounded-full px-6 py-2.5 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>
            Browse all internships
          </Link>
        </div>
      </div>
    );
  }

  // Compute vertical breakdown
  const verticalCounts: Record<string, number> = {};
  const companiesSet = new Set<string>();
  for (const p of postings) {
    if (p.vertical) verticalCounts[p.vertical] = (verticalCounts[p.vertical] || 0) + 1;
    companiesSet.add(p.company);
  }
  const verticals = Object.entries(verticalCounts).sort((a, b) => b[1] - a[1]);
  const verticalLabel = (v: string) => v.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Back link */}
        <Link href="/internships" className="inline-flex items-center gap-1.5 text-sm font-medium mb-6 transition-colors hover:opacity-80" style={{ color: "var(--primary)" }}>
          <ArrowLeft className="h-4 w-4" />All Internships
        </Link>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ background: "var(--tint)" }}>
              <MapPin className="h-6 w-6" style={{ color: "var(--primary)" }} />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold" style={{ color: "var(--ink)" }}>
                Internships in {locationName}
              </h1>
              <p style={{ color: "var(--muted)" }}>
                {`${postings.length} ${postings.length !== 1 ? "internships" : "internship"} · ${companiesSet.size} ${companiesSet.size !== 1 ? "companies" : "company"}`}
              </p>
            </div>
          </div>

          {/* Vertical chips */}
          {verticals.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {verticals.map(([v, count]) => (
                <span key={v} className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: "var(--tint)", color: "var(--primary)" }}>
                  {verticalLabel(v)} ({count})
                </span>
              ))}
            </div>
          )}

          {/* Info line for buckets */}
          {slug === "multiple-locations" && (
            <p className="mt-3 text-sm" style={{ color: "var(--muted)" }}>
              These internships span several locations. The exact site is listed in each posting.
            </p>
          )}
        </div>

        {/* Postings */}
        {postings.length === 0 ? (
          <div className="rounded-2xl border bg-white py-16 text-center" style={{ borderColor: "var(--line)" }}>
            <p className="text-lg font-semibold" style={{ color: "var(--muted)" }}>No live internships in {locationName} right now</p>
            <Link href="/internships" className="mt-3 inline-block text-sm font-medium" style={{ color: "var(--primary)" }}>Browse all internships</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {postings.map((p) => (
              <a
                key={p.id}
                href={p.apply_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl border bg-white p-5 transition-all hover:shadow-md"
                style={{ borderColor: "var(--line)" }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/internships/company/${companyToSlug(p.company)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-sm font-bold hover:underline"
                        style={{ color: "var(--primary)" }}
                      >
                        {p.company}
                      </Link>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${WORK_MODE_COLORS[p.work_mode] || "bg-gray-50 text-gray-600"}`}>
                        {WORK_MODES[p.work_mode] || p.work_mode}
                      </span>
                      <DeadlineBadge deadline={p.application_deadline} />
                      {p.pay && p.pay.trim() && (
                        <span className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: "#F0FDF4", color: "#16a34a", border: "1px solid #bbf7d0" }}>
                          <DollarSign className="h-2.5 w-2.5" />{p.pay}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-base font-semibold" style={{ color: "var(--ink)" }}>{p.title}</h3>
                    {p.description && <p className="mt-1 text-sm line-clamp-2" style={{ color: "var(--muted)" }}>{p.description}</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs" style={{ color: "var(--muted)" }}>
                      {p.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{p.location}</span>}
                      {p.term && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{p.term}</span>}
                      {p.application_deadline && (
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />Apply by {formatDate(p.application_deadline)}</span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-white" style={{ background: "var(--primary)" }}>
                    Apply <ExternalLink className="h-3 w-3" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* Browse by city link */}
        <div className="mt-8 text-center">
          <Link href="/internships/locations" className="text-sm font-medium hover:underline" style={{ color: "var(--primary)" }}>
            Browse all cities
          </Link>
        </div>
      </div>
    </div>
  );
}

export default async function LocationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Sync validation BEFORE Suspense — ensures real 404 HTTP status
  if (!slug || !/^[a-z0-9-]+$/.test(slug) || !isPlausibleLocationSlug(slug)) {
    notFound();
  }

  return (
    <Suspense fallback={
      <div className="min-h-screen bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <h1 className="text-3xl font-extrabold" style={{ color: "var(--ink)" }}>Internships in {slugToLocationName(slug)}</h1>
          <div className="mt-4 animate-pulse h-24 rounded-xl" style={{ background: "var(--line)" }} />
        </div>
      </div>
    }>
      <LocationContent slug={slug} />
    </Suspense>
  );
}
