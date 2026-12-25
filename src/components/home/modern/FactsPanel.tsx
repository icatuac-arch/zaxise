"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Fact {
  id: number;
  text: string;
  explanation?: string;
  category?: string;
}

export default function FactsPanel() {
  const [fact, setFact] = useState<Fact | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchFact = async () => {
    try {
      const res = await fetch("/api/facts/daily");
      if (res.ok) {
        const data = await res.json();
        setFact(data.fact ?? data);
      }
    } catch {
      // fallback
    }
    setLoading(false);
  };

  const nextFact = async () => {
    try {
      const res = await fetch("/api/facts/facts?random=1&limit=1");
      if (res.ok) {
        const data = await res.json();
        const facts = data.facts ?? data.data ?? [];
        if (facts.length) setFact(facts[0]);
      }
    } catch {
      // keep current
    }
  };

  useEffect(() => { fetchFact(); }, []);

  return (
    <section
      className="relative flex min-h-[360px] flex-col justify-end overflow-hidden rounded-[24px] p-[30px]"
      style={{
        background: "radial-gradient(ellipse at 85% 20%, var(--accent) 0%, color-mix(in srgb, var(--dark) 70%, black) 24%, var(--dark) 60%, color-mix(in srgb, var(--dark) 90%, black) 100%)",
        color: "white",
        isolation: "isolate",
      }}
    >
      {/* Decorative orb */}
      <div
        className="absolute right-6 top-4 h-[135px] w-[135px] rounded-full"
        style={{
          background: "radial-gradient(circle at 34% 30%, var(--accent), color-mix(in srgb, var(--accent) 50%, var(--dark)) 55%, var(--dark) 85%)",
          boxShadow: "0 0 45px color-mix(in srgb, var(--accent) 25%, transparent)",
          zIndex: -1,
        }}
      />

      <div
        className="text-[11px] font-[700] uppercase tracking-[1.4px]"
        style={{ color: "var(--accent)" }}
      >
        The Jayoti Daily Discovery
      </div>
      <h2 className="mt-1.5 mb-3 text-[15px] font-[650]" style={{ letterSpacing: ".1px" }}>
        Did you know?
      </h2>

      {loading ? (
        <div className="h-[80px] animate-pulse rounded-lg" style={{ background: "rgba(255,255,255,0.1)" }} />
      ) : fact ? (
        <>
          <h3
            className="mb-3 text-[clamp(28px,3vw,43px)] font-[650] leading-[1.15]"
            style={{ letterSpacing: "-1.7px", maxWidth: 470 }}
          >
            {fact.text}
          </h3>
          {fact.explanation && (
            <p className="mb-4 max-w-[420px] text-[14px]" style={{ color: "rgba(255,255,255,0.8)" }}>
              {fact.explanation}
            </p>
          )}
        </>
      ) : (
        <h3 className="mb-3 text-[32px] font-[650] leading-[1.15]" style={{ letterSpacing: "-1.7px" }}>
          A day on Venus is longer than its year.
        </h3>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={nextFact}
          className="rounded-full px-[18px] py-[11px] text-[13px] font-[650]"
          style={{ background: "white", color: "var(--dark)", border: "none", cursor: "pointer" }}
        >
          Surprise me ↻
        </button>
        <Link href="/facts" className="text-[13px] font-[600]" style={{ color: "white" }}>
          Explore more ↗
        </Link>
      </div>

      <p className="mt-3 text-[11px]" style={{ color: "rgba(255,255,255,0.5)" }}>
        From the Jayoti fact library · 40,000+ facts
      </p>
    </section>
  );
}
