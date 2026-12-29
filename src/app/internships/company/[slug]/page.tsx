import { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import { Briefcase, MapPin, Clock, ExternalLink, Calendar, DollarSign, ArrowLeft, Building2 } from "lucide-react";
import { companyToSlug } from "@/lib/internships";

/* ---------- helpers (mirrored from InternshipsBoard) ---------- */

function formatDate(d: string | null): string {
  if (!d) return "";
  return new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function daysUntil(d: string | null): number | null {
  if (!d) return null;
  const today = new Date();
  const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const deadlineMid = new Date(d + "T00:00:00").getTime();
  return Math.round((deadlineMid - todayMid) / 86400000);
}

function DeadlineBadge({ deadline }: { deadline: string | null }) {
  const days = daysUntil(deadline);
  if (days === null || days < 0) return null;

  if (days === 0) {
    return (
      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white bg-red-600">
        Closes today
      </span>
    );
  }
  if (days <= 7) {
    return (
      <span
        className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
        style={{ background: days <= 3 ? "#dc2626" : "#d97706" }}
      >
        Closes in {days} day{days !== 1 ? "s" : ""}
      </span>
    );
  }
  if (days <= 30) {
    return (
      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold bg-gray-100 text-gray-600">
        Closes {formatDate(deadline)}
      </span>
    );
  }
  return null;
}

const WORK_MODES: Record<string, string> = {
  onsite: "On-site",
  hybrid: "Hybrid",
  remote: "Remote",
};

const WORK_MODE_COLORS: Record<string, string> = {
  onsite: "bg-blue-50 text-blue-700",
  hybrid: "bg-purple-50 text-purple-700",
  remote: "bg-green-50 text-green-700",
};

/* ---------- metadata ---------- */

export const metadata: Metadata = {
  title: "Company Internships",
  description: "Browse internship opportunities at this company. Apply directly with verified links.",
};

/* ---------- page ---------- */

async function CompanyContent({ slug }: { slug: string }) {
  await connection();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return (
      <div className="min-h-screen bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 text-center">
          <p className="text-lg text-muted">Company page unavailable.</p>
        </div>
      </div>
    );
  }

  const supabase = createClient(url, key);
  const today = new Date().toISOString().split("T")[0];

  // Fetch all active internships, then filter by slug match
  const { data } = await supabase
    .from("internships")
    .select("*")
    .is("retired_at", null)
    .or(`application_deadline.is.null,application_deadline.gte.${today}`)
    .order("application_deadline", { ascending: true, nullsFirst: false })
    .order("first_seen_at", { ascending: false });

  const allPostings = data || [];
  const postings = allPostings.filter((p) => companyToSlug(p.company) === slug);

  // Sort: nearest deadline first, nulls last, then newest first_seen_at
  postings.sort((a, b) => {
    const dA = a.application_deadline;
    const dB = b.application_deadline;
    if (dA && dB) {
      const cmp = dA.localeCompare(dB);
      if (cmp !== 0) return cmp;
    } else if (dA && !dB) return -1;
    else if (!dA && dB) return 1;
    return b.first_seen_at.localeCompare(a.first_seen_at);
  });

  const companyName = postings.length > 0 ? postings[0].company : slug.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Back link */}
        <Link
          href="/internships"
          className="inline-flex items-center gap-1.5 text-sm font-medium mb-6 transition-colors hover:opacity-80"
          style={{ color: "var(--primary)" }}
        >
          <ArrowLeft className="h-4 w-4" />
          All Internships
        </Link>

        {/* Company header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ background: "var(--tint)" }}>
              <Building2 className="h-6 w-6" style={{ color: "var(--primary)" }} />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold" style={{ color: "var(--ink)" }}>{companyName}</h1>
              <p style={{ color: "var(--muted)" }}>
                {`${postings.length} open ${postings.length !== 1 ? "positions" : "position"}`}
              </p>
            </div>
          </div>
        </div>

        {/* Postings */}
        {postings.length === 0 ? (
          <div className="rounded-2xl border bg-white py-16 text-center" style={{ borderColor: "var(--line)" }}>
            <p className="text-lg font-semibold" style={{ color: "var(--muted)" }}>No open internships at this company right now</p>
            <Link href="/internships" className="mt-3 inline-block text-sm font-medium" style={{ color: "var(--primary)" }}>
              Browse all internships
            </Link>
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
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${WORK_MODE_COLORS[p.work_mode] || "bg-gray-50 text-gray-600"}`}>
                        {WORK_MODES[p.work_mode] || p.work_mode}
                      </span>
                      <DeadlineBadge deadline={p.application_deadline} />
                    </div>
                    <h3 className="mt-1 text-base font-semibold" style={{ color: "var(--ink)" }}>{p.title}</h3>
                    {p.description && (
                      <p className="mt-1 text-sm line-clamp-2" style={{ color: "var(--muted)" }}>{p.description}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs" style={{ color: "var(--muted)" }}>
                      {p.location && (
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{p.location}</span>
                      )}
                      {p.term && (
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{p.term}</span>
                      )}
                      {p.pay && (
                        <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />{p.pay}</span>
                      )}
                      {p.application_deadline && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Apply by {formatDate(p.application_deadline)}
                        </span>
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
      </div>
    </div>
  );
}

async function CompanyPageInner({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CompanyContent slug={slug} />;
}

export default function CompanyPage(props: { params: Promise<{ slug: string }> }) {
  return <CompanyPageInner {...props} />;
}
