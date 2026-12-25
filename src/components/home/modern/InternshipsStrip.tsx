"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Posting {
  id: string;
  company: string;
  title: string;
  location?: string;
  work_mode?: string;
  application_deadline?: string;
  apply_url?: string;
}

export default function InternshipsStrip() {
  const [postings, setPostings] = useState<Posting[]>([]);

  useEffect(() => {
    fetch("/api/internships/state", { headers: { "x-api-key": "public" } })
      .catch(() => null);

    // Fetch from the internships page data
    fetch("/api/portal/top-deals") // placeholder — we'll use real data from supabase
      .catch(() => null);

    // Load directly from supabase via the internship page's data
    fetch("/internships", { headers: { Accept: "text/html" } })
      .catch(() => null);

    // Fetch from supabase directly
    import("@/lib/supabase/client").then(({ createClient }) => {
      const sb = createClient();
      sb.from("internships")
        .select("id, company, title, location, work_mode, application_deadline, apply_url")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(3)
        .then(({ data }) => {
          if (data?.length) setPostings(data);
        });
    });
  }, []);

  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return d;
    }
  };

  if (!postings.length) {
    return (
      <div className="rounded-[18px] p-5 text-center" style={{ background: "var(--tint)" }}>
        <p className="text-[14px]" style={{ color: "var(--muted)" }}>
          Help a student find their next opportunity.
        </p>
        <Link href="/internships" className="mt-2 inline-block text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
          Browse internships ↗
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-3 text-[14px]" style={{ color: "var(--muted)" }}>
        Help a student find their next opportunity.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {postings.map((p) => (
          <article
            key={p.id}
            className="rounded-[14px] border p-4"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <small className="text-[12px] font-[700]" style={{ color: "var(--primary)" }}>{p.company}</small>
            <h3 className="mt-1 text-[14px] font-[650] leading-snug">{p.title}</h3>
            <p className="mt-1.5 text-[12px]" style={{ color: "var(--muted)" }}>
              {p.location || p.work_mode}
              {p.application_deadline && ` · Due ${formatDate(p.application_deadline)}`}
            </p>
            <div className="mt-3 flex gap-2">
              <a
                href={p.apply_url || "/internships"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[12px] font-[600]"
                style={{ color: "var(--primary)" }}
              >
                Check listing ↗
              </a>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${p.company}: ${p.title} — ${p.location || ""}. Check: https://jayoti.com/internships`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[12px] font-[600]"
                style={{ color: "var(--muted)" }}
                aria-label={`Share ${p.company} internship on WhatsApp`}
              >
                Share ↗
              </a>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-2 text-[11px]" style={{ color: "var(--muted)" }}>
        Source: Jayoti internship directory. Employer availability not independently confirmed. Check before applying.
      </p>
    </div>
  );
}
