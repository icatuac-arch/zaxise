import { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";
import { companyToSlug } from "@/lib/internships";

export const metadata: Metadata = {
  title: "Companies — Internships",
  description: "Browse all companies with open internship positions.",
  alternates: { canonical: "/internships/company" },
};

async function CompanyIndexContent() {
  await connection();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 text-center">
        <p className="text-lg" style={{ color: "var(--muted)" }}>Company directory unavailable.</p>
      </div>
    );
  }

  const supabase = createClient(url, key);
  const today = new Date().toISOString().split("T")[0];

  const { data } = await supabase
    .from("internships")
    .select("company")
    .is("retired_at", null)
    .or(`application_deadline.is.null,application_deadline.gte.${today}`);

  const rows = data || [];

  // Count postings per company
  const counts: Record<string, number> = {};
  for (const r of rows) {
    counts[r.company] = (counts[r.company] || 0) + 1;
  }

  const companies = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count, slug: companyToSlug(name) }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Link
        href="/internships"
        className="inline-flex items-center gap-1.5 text-sm font-medium mb-6 transition-colors hover:opacity-80"
        style={{ color: "var(--primary)" }}
      >
        <ArrowLeft className="h-4 w-4" />
        All Internships
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: "var(--tint)" }}>
            <Building2 className="h-5 w-5" style={{ color: "var(--primary)" }} />
          </div>
          <h1 className="text-3xl font-extrabold" style={{ color: "var(--ink)" }}>Companies</h1>
        </div>
        <p style={{ color: "var(--muted)" }}>
          {companies.length} {companies.length !== 1 ? "companies" : "company"} with open internships
        </p>
      </div>

      {companies.length === 0 ? (
        <div className="rounded-2xl border bg-white py-16 text-center" style={{ borderColor: "var(--line)" }}>
          <p className="text-lg font-semibold" style={{ color: "var(--muted)" }}>No companies with open internships right now</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {companies.map((c) => (
            <Link
              key={c.slug}
              href={`/internships/company/${c.slug}`}
              className="flex items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 transition-all hover:shadow-md hover:border-[var(--primary)]"
              style={{ borderColor: "var(--line)" }}
            >
              <span className="text-sm font-semibold truncate" style={{ color: "var(--ink)" }}>{c.name}</span>
              <span
                className="shrink-0 text-xs font-bold rounded-full px-2 py-0.5"
                style={{ background: "var(--tint)", color: "var(--primary)" }}
              >
                {c.count}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CompanyIndexPage() {
  return (
    <div className="min-h-screen bg-paper">
      <Suspense fallback={<div className="py-24 text-center text-muted">Loading companies...</div>}>
        <CompanyIndexContent />
      </Suspense>
    </div>
  );
}
