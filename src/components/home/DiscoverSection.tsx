"use client";

import { useState, useEffect, useCallback } from "react";

export default function DiscoverSection() {
  const [fact, setFact] = useState("");
  const [loading, setLoading] = useState(false);

  const seenRef = useState<Set<string>>(() => new Set())[0];

  const fetchFact = useCallback(async () => {
    setLoading(true);
    // Try up to 3 times to get a fact we haven't shown yet
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(`/api/facts?random=true`, { cache: 'no-store' });
        const data = await res.json();
        const text = data.fact?.text;
        if (text && !seenRef.has(text)) {
          seenRef.add(text);
          // Keep seen set from growing too large
          if (seenRef.size > 200) {
            const first = seenRef.values().next().value;
            if (first) seenRef.delete(first);
          }
          setFact(text);
          setLoading(false);
          return;
        }
      } catch {
        break;
      }
    }
    setFact("The human brain uses about 20% of the body's total energy.");
    setLoading(false);
  }, [seenRef]);

  useEffect(() => {
    fetchFact();
  }, [fetchFact]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Did You Know */}
      <section
        className="rounded-[20px] border bg-white p-5"
        style={{ borderColor: "var(--line)", boxShadow: "0 12px 36px var(--card-shadow)" }}
      >
        <div className="text-[11px] font-[800] uppercase tracking-[1.4px]" style={{ color: "var(--primary)" }}>
          Did you know?
        </div>
        <div className="my-3 text-[17px] font-[600] leading-[1.5]" style={{ letterSpacing: "-0.35px", opacity: loading ? 0.4 : 1, transition: "opacity 0.2s" }}>
          {fact || "Loading..."}
        </div>
        <div className="flex items-center justify-between">
          <button
            onClick={fetchFact}
            disabled={loading}
            className="border-0 bg-transparent p-0 text-[13px] font-[750] transition-colors disabled:opacity-50"
            style={{ color: "var(--primary)" }}
          >
            Another fact →
          </button>
          <a href="/facts" className="text-[11px] font-[650]" style={{ color: "var(--primary)" }}>
            40K+ facts ↗
          </a>
        </div>
      </section>

      {/* Time & Space */}
      <section
        className="rounded-[20px] p-5"
        style={{ background: "var(--tint)", border: "1px solid var(--line)", boxShadow: "0 12px 36px var(--card-shadow)" }}
      >
        <div className="text-[11px] font-[800] uppercase tracking-[1.4px]" style={{ color: "var(--primary)" }}>
          Beyond our world
        </div>
        <h3 className="mt-3 text-[18px] font-[750] leading-[1.25]" style={{ letterSpacing: "-0.5px" }}>
          Time &amp; Space
        </h3>
        <p className="mt-2 text-[12px]" style={{ color: "var(--muted)" }}>
          World clocks, ISS tracker, NASA picture of the day, eclipses, moon phases and more.
        </p>
        <a href="/time" className="mt-3 inline-block text-[13px] font-[750]" style={{ color: "var(--primary)" }}>
          Explore time &amp; space ↗
        </a>
      </section>

      {/* Tools */}
      <section
        className="rounded-[20px] p-5"
        style={{ background: "var(--tint)", border: "1px solid var(--line)", boxShadow: "0 12px 36px var(--card-shadow)" }}
      >
        <div className="text-[11px] font-[800] uppercase tracking-[1.4px]" style={{ color: "var(--primary)" }}>
          Free utilities
        </div>
        <h3 className="mt-3 text-[18px] font-[750] leading-[1.25]" style={{ letterSpacing: "-0.5px" }}>
          Tools &amp; Calculators
        </h3>
        <p className="mt-2 text-[12px]" style={{ color: "var(--muted)" }}>
          PDF tools, image editors, unit converters, finance calculators — all browser-based.
        </p>
        <div className="mt-3 flex gap-3">
          <a href="/tools" className="text-[13px] font-[750]" style={{ color: "var(--primary)" }}>
            Tools ↗
          </a>
          <a href="/calc" className="text-[13px] font-[750]" style={{ color: "var(--primary)" }}>
            Calculators ↗
          </a>
        </div>
      </section>

      {/* Explore */}
      <section
        className="rounded-[20px] p-5"
        style={{ background: "var(--tint)", border: "1px solid var(--line)", boxShadow: "0 12px 36px var(--card-shadow)" }}
      >
        <div className="text-[11px] font-[800] uppercase tracking-[1.4px]" style={{ color: "var(--primary)" }}>
          Discover more
        </div>
        <h3 className="mt-3 text-[18px] font-[750] leading-[1.25]" style={{ letterSpacing: "-0.5px" }}>
          Explore Jayoti
        </h3>
        <p className="mt-2 text-[12px]" style={{ color: "var(--muted)" }}>
          Travel guides, life in America, near me, deals, internships, and more.
        </p>
        <a href="/explore" className="mt-3 inline-block text-[13px] font-[750]" style={{ color: "var(--primary)" }}>
          See everything ↗
        </a>
      </section>
    </div>
  );
}
