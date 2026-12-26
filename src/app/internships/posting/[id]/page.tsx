import { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import { Briefcase, MapPin, Clock, ExternalLink, Calendar, DollarSign, ArrowLeft, Building2 } from "lucide-react";
import { companyToSlug } from "@/lib/internships";
import { extractDuration, extractHousingRelocation, extractSkills, extractMajors, extractHoursPerWeek } from "@/lib/internships-extractors";
import { notFound } from "next/navigation";

function formatDate(d: string | null): string {
  if (!d) return "";
  return new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return { title: "Internship" };

  const supabase = createClient(url, key);
  const { data } = await supabase.from("internships").select("title,company,location,description").eq("id", id).single();
  if (!data) return { title: "Internship Not Found" };

  const desc = data.description ? data.description.slice(0, 160) : `${data.title} at ${data.company}`;
  return {
    title: `${data.title} at ${data.company}`,
    description: desc,
  };
}

async function PostingContent({ id }: { id: string }) {
  await connection();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  const supabase = createClient(url, key);
  const { data: p } = await supabase.from("internships").select("*").eq("id", id).is("retired_at", null).single();
  if (!p) return notFound();

  const duration = extractDuration(p.description, p.requirements);
  const housing = extractHousingRelocation(p.description, p.requirements);
  const skills = extractSkills(p.description, p.requirements);
  const majorsResult = extractMajors(p.description, p.requirements);
  const hours = extractHoursPerWeek(p.description, p.requirements);

  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Link href="/internships" className="inline-flex items-center gap-1.5 text-sm font-medium mb-6 transition-colors hover:opacity-80" style={{ color: "var(--primary)" }}>
          <ArrowLeft className="h-4 w-4" />All Internships
        </Link>

        <div className="rounded-2xl border bg-white p-6 sm:p-8" style={{ borderColor: "var(--line)" }}>
          {/* Header */}
          <div className="mb-6">
            <Link href={`/internships/company/${companyToSlug(p.company)}`} className="text-sm font-bold hover:underline" style={{ color: "var(--primary)" }}>
              {p.company}
            </Link>
            <h1 className="text-2xl font-extrabold mt-1" style={{ color: "var(--ink)" }}>{p.title}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-3 text-sm" style={{ color: "var(--muted)" }}>
              {p.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{p.location}</span>}
              {p.work_mode && <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold bg-blue-50 text-blue-700">{p.work_mode}</span>}
              {p.term && <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{p.term}</span>}
            </div>
          </div>

          {/* Key details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {p.pay && (
              <div className="rounded-xl p-3" style={{ background: "#F0FDF4", border: "1px solid #bbf7d0" }}>
                <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Pay</p>
                <p className="text-sm font-bold" style={{ color: "#16a34a" }}>{p.pay}</p>
              </div>
            )}
            {p.application_deadline && (
              <div className="rounded-xl p-3" style={{ background: "#FEF3C7", border: "1px solid #FDE68A" }}>
                <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Deadline</p>
                <p className="text-sm font-bold" style={{ color: "#92400E" }}>{formatDate(p.application_deadline)}</p>
              </div>
            )}
            {duration.length > 0 && (
              <div className="rounded-xl p-3" style={{ background: "#EDE9FE", border: "1px solid #DDD6FE" }}>
                <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Duration</p>
                <p className="text-sm font-bold" style={{ color: "#6D28D9" }}>{duration[0].label}</p>
              </div>
            )}
            {hours.length > 0 && (
              <div className="rounded-xl p-3" style={{ background: "var(--tint)", border: "1px solid var(--line)" }}>
                <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Hours/week</p>
                <p className="text-sm font-bold" style={{ color: "var(--primary)" }}>{hours.map(h => h.label).join("; ")}</p>
              </div>
            )}
            {p.first_seen_at && (
              <div className="rounded-xl p-3" style={{ background: "#F3F4F6", border: "1px solid #E5E7EB" }}>
                <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Added to board</p>
                <p className="text-sm font-bold" style={{ color: "#374151" }}>{formatDate(p.first_seen_at)}</p>
              </div>
            )}
          </div>

          {/* Chips: hours, housing, skills, majors */}
          <div className="flex flex-wrap gap-2 mb-6">
            {hours.map((h, i) => (
              <span key={`hrs-${i}`} className="rounded-full px-3 py-1 text-xs font-semibold cursor-help" style={{ background: "var(--tint)", color: "var(--primary)", border: "1px solid var(--line)" }} title={h.sourceSentence}>{h.label}</span>
            ))}
            {housing.map((h, i) => (
              <span key={i} className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: "#DBEAFE", color: "#1D4ED8" }}>{h.label}</span>
            ))}
            {skills.map((s, i) => (
              <span key={i} className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: "#FEF3C7", color: "#92400E" }}>{s.skill}{s.preferred ? " (preferred)" : ""}</span>
            ))}
            {majorsResult.allMajors && (
              <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: "#D1FAE5", color: "#065F46" }}>All majors</span>
            )}
            {majorsResult.majors.map((m, i) => (
              <span key={i} className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: "#FCE7F3", color: "#9D174D" }}>{m.major}</span>
            ))}
            {majorsResult.orRelatedField && <span className="text-xs" style={{ color: "var(--muted)" }}>(or related field)</span>}
          </div>

          {/* Description */}
          {p.description && (
            <div className="mb-6">
              <h2 className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: "var(--muted)" }}>Description</h2>
              <div className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--ink)" }}>{p.description}</div>
            </div>
          )}

          {/* Requirements */}
          {p.requirements && (
            <div className="mb-6">
              <h2 className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: "var(--muted)" }}>Requirements</h2>
              <div className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--ink)" }}>{p.requirements}</div>
            </div>
          )}

          {/* Apply button */}
          <a
            href={p.apply_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white transition-all hover:opacity-90"
            style={{ background: "var(--primary)" }}
          >
            Apply Now <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

async function PostingPageInner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper p-8 text-center text-muted">Loading...</div>}>
      <PostingContent id={id} />
    </Suspense>
  );
}

export default function PostingPage(props: { params: Promise<{ id: string }> }) {
  return <PostingPageInner {...props} />;
}
