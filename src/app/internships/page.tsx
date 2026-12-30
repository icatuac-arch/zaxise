import { Suspense } from "react";
import { Metadata } from "next";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import { Building2 } from "lucide-react";
import InternshipsBoard from "@/components/internships/InternshipsBoard";
import { companyToSlug } from "@/lib/internships";

export const metadata: Metadata = {
  title: "Internships — Find Your Next Opportunity",
  description: "Verified internship postings across tech, engineering, finance, and more. Direct apply links, updated daily.",
  alternates: { canonical: "/internships" },
};

async function InternshipsContent({ initialSearch }: { initialSearch: string }) {
  await connection(); // opt into dynamic rendering

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-line bg-white py-20 text-center">
          <p className="text-4xl mb-4">🎓</p>
          <h1 className="text-2xl font-bold">Internships Coming Soon</h1>
          <p className="mt-2 text-muted">Verified internship postings will appear here once the first feed is pushed.</p>
        </div>
      </div>
    );
  }

  const supabase = createClient(url, key);
  const today = new Date().toISOString().split("T")[0];

  // First get the exact count (Supabase defaults to 1000 row limit)
  const { count: totalCount } = await supabase
    .from("internships")
    .select("id", { count: "exact", head: true })
    .is("retired_at", null)
    .or(`application_deadline.is.null,application_deadline.gte.${today}`);

  // Fetch all rows — paginate past Supabase's 1000-row default limit
  const allPostings: any[] = [];
  const pageSize = 1000;
  let from = 0;
  while (true) {
    const { data: page } = await supabase
      .from("internships")
      .select("*")
      .is("retired_at", null)
      .or(`application_deadline.is.null,application_deadline.gte.${today}`)
      .order("application_deadline", { ascending: true, nullsFirst: false })
      .order("first_seen_at", { ascending: false })
      .range(from, from + pageSize - 1);
    if (!page || page.length === 0) break;
    allPostings.push(...page);
    if (page.length < pageSize) break;
    from += pageSize;
  }

  const postings = allPostings;

  if (postings.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-line bg-white py-20 text-center">
          <p className="text-4xl mb-4">🎓</p>
          <h1 className="text-2xl font-bold">Internships Coming Soon</h1>
          <p className="mt-2 text-muted">Verified internship postings will appear here once the first feed is pushed.</p>
        </div>
      </div>
    );
  }

  // Compute top companies by posting count
  const companyCounts: Record<string, number> = {};
  for (const p of postings) {
    companyCounts[p.company] = (companyCounts[p.company] || 0) + 1;
  }
  const topCompanies = Object.entries(companyCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Top Companies — above the board, hidden by InternshipsBoard when searching */}
      {topCompanies.length > 0 && (
        <div id="internships-top-companies" className="mb-8 rounded-2xl border p-6" style={{ borderColor: "var(--line)", background: "linear-gradient(135deg, var(--tint), #fff, var(--tint))" }}>
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="h-5 w-5" style={{ color: "var(--primary)" }} />
            <h2 className="text-lg font-extrabold" style={{ color: "var(--ink)" }}>Top Companies</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {topCompanies.map(([name, count]) => (
              <Link
                key={name}
                href={`/internships/company/${companyToSlug(name)}`}
                className="flex items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 transition-all hover:shadow-md hover:border-[var(--primary)]"
                style={{ borderColor: "var(--line)" }}
              >
                <span className="text-sm font-semibold truncate" style={{ color: "var(--ink)" }}>{name}</span>
                <span className="shrink-0 text-xs font-bold rounded-full px-2 py-0.5" style={{ background: "var(--tint)", color: "var(--primary)" }}>
                  {count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <InternshipsBoard postings={postings} feedDate={today} totalCount={totalCount ?? postings.length} initialSearch={initialSearch} />
    </div>
  );
}

async function InternshipsPageInner({ searchParams }: { searchParams: Promise<{ search?: string; q?: string }> }) {
  await connection();
  const params = await searchParams;
  const initialSearch = params.search || params.q || "";
  return <InternshipsContent initialSearch={initialSearch} />;
}

export default function InternshipsPage({ searchParams }: { searchParams: Promise<{ search?: string; q?: string }> }) {
  return (
    <div className="min-h-screen bg-paper">
      <Suspense fallback={<div className="py-24 text-center text-muted">Loading internships...</div>}>
        <InternshipsPageInner searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
