"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useMetro } from "@/lib/MetroContext";

interface Insight {
  type: string;
  text: string;
  source?: string;
}

const TYPE_LABELS: Record<string, { label: string; color: string }> = {
  trend: { label: "Trend", color: "#2563eb" },
  tip: { label: "Tip", color: "#16a34a" },
  stat: { label: "Stat", color: "#9333ea" },
  warning: { label: "Warning", color: "#dc2626" },
  insight: { label: "Insight", color: "#ca8a04" },
};

function typeBadge(type: string) {
  const t = TYPE_LABELS[type?.toLowerCase()] || { label: type || "Info", color: "var(--muted)" };
  return (
    <span
      className="inline-block rounded-full px-[10px] py-[2px] text-[11px] font-[600] uppercase tracking-wide"
      style={{ background: t.color + "18", color: t.color }}
    >
      {t.label}
    </span>
  );
}

export default function HousingInsightsPage() {
  const { metro, metroLabel } = useMetro();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [total, setTotal] = useState(0);
  const [source, setSource] = useState<"metro" | "national">("metro");
  const [loading, setLoading] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  useEffect(() => {
    setLoading(true);
    // Fetch ALL insights (the API returns 3 random ones, so we query Supabase directly via a custom param)
    const url = metro
      ? `/api/v1/housing-insights?metro=${metro}&all=1`
      : `/api/v1/housing-insights?all=1`;
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        setInsights(d.insights || []);
        setTotal(d.total || 0);
        setSource(d.source || "metro");
      })
      .catch(() => {})
      .finally(() => { setLoading(false); setHasFetched(true); });
  }, [metro]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/life"
        className="text-[13px] font-[600] mb-4 inline-block"
        style={{ color: "var(--primary)" }}
      >
        &larr; Life in America
      </Link>
      <h2
        className="text-[34px] font-[700]"
        style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}
      >
        Housing insights
      </h2>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        {loading
          ? "Loading housing insights..."
          : !hasFetched
          ? "Data-driven housing insights. Set your metro for local data."
          : metro
          ? `${total} data-driven housing insights for ${metroLabel}.`
          : `${total} national housing insights. Set your metro for local data.`}
        {source === "national" && metro && (
          <span className="ml-1">(Showing national data &mdash; metro-specific insights coming soon.)</span>
        )}
      </p>

      {loading ? (
        <div className="mt-10 flex items-center gap-2 text-[14px]" style={{ color: "var(--muted)" }}>
          Loading insights&hellip;
        </div>
      ) : !hasFetched ? null : insights.length === 0 ? (
        <div className="mt-10 text-[14px]" style={{ color: "var(--muted)" }}>
          No housing insights available yet. Check back soon.
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-4">
          {insights.map((ins, i) => (
            <div
              key={i}
              className="rounded-[14px] p-[20px]"
              style={{ background: "var(--tint)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                {typeBadge(ins.type)}
              </div>
              <p className="text-[15px] leading-[1.6]" style={{ color: "var(--ink)" }}>
                {ins.text}
              </p>
              {ins.source && (
                <p className="mt-2 text-[12px]" style={{ color: "var(--muted)" }}>
                  Source: {ins.source}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 pt-6" style={{ borderTop: "1px solid var(--border)" }}>
        <Link
          href="/life/housing"
          className="text-[14px] font-[500]"
          style={{ color: "var(--primary)" }}
        >
          Housing guide for new arrivals &rarr;
        </Link>
      </div>
    </div>
  );
}
