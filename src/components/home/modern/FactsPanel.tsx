"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";

interface Fact {
  text: string;
  explanation?: string;
  category?: string;
}

/**
 * Daily Discovery — fetches a random fact from 40K+ library on each load.
 * "Surprise me" fetches another random one.
 */
export default function FactsPanel() {
  const [fact, setFact] = useState<Fact | null>(null);
  const [loaded, setLoaded] = useState(false);

  const fetchRandom = useCallback(async () => {
    try {
      const res = await fetch(`/api/facts?random=true&_=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      if (data.fact?.text) {
        setFact(data.fact);
        setLoaded(true);
        return;
      }
    } catch {}
    // Fallback
    setFact({ text: "A day on Venus is longer than its year.", explanation: "Venus takes about 243 Earth days to rotate once, but only 225 to orbit the Sun.", category: "Space" });
    setLoaded(true);
  }, []);

  useEffect(() => { fetchRandom(); }, [fetchRandom]);

  return (
    <section
      className="relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[24px] p-[30px] pt-[40px]"
      style={{
        background: "radial-gradient(ellipse at 85% 20%, var(--accent) 0%, color-mix(in srgb, var(--dark) 70%, black) 24%, var(--dark) 60%, color-mix(in srgb, var(--dark) 90%, black) 100%)",
        color: "white",
        isolation: "isolate",
      }}
    >
      <div
        className="absolute right-6 top-4 h-[135px] w-[135px] rounded-full"
        style={{
          background: "radial-gradient(circle at 34% 30%, var(--accent), color-mix(in srgb, var(--accent) 50%, var(--dark)) 55%, var(--dark) 85%)",
          boxShadow: "0 0 45px color-mix(in srgb, var(--accent) 25%, transparent)",
          zIndex: -1,
        }}
      />

      <div className="text-[11px] font-[700] uppercase tracking-[1.4px]" style={{ color: "var(--accent)" }}>
        The Jayoti Daily Discovery
      </div>
      <h2 className="mt-1.5 mb-3 text-[15px] font-[650]" style={{ letterSpacing: ".1px" }}>
        Did you know?
      </h2>

      {loaded && fact ? (
        <>
          <h3
            className="mb-3 font-[650] leading-[1.12]"
            style={{ letterSpacing: "-1.7px", maxWidth: 470, fontSize: "clamp(28px,3.5vw,43px)" }}
          >
            {fact.text}
          </h3>
          {fact.explanation && fact.text.length < 100 && (
            <p className="mb-3 max-w-[420px] text-[14px] line-clamp-2" style={{ color: "rgba(255,255,255,0.8)" }}>
              {fact.explanation}
            </p>
          )}
        </>
      ) : (
        <div className="mb-3 h-[80px] flex items-center">
          <div className="h-6 w-3/4 rounded bg-white/10 animate-pulse" />
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={fetchRandom}
          className="rounded-full px-[18px] py-[11px] text-[13px] font-[650]"
          style={{ background: "white", color: "var(--dark)", border: "none", cursor: "pointer" }}
        >
          Surprise me
        </button>
        <Link href="/facts" className="text-[13px] font-[600]" style={{ color: "white" }}>
          Explore more
        </Link>
      </div>

      <p className="mt-3 text-[11px]" style={{ color: "rgba(255,255,255,0.5)" }}>
        {fact?.category && <span>{fact.category} · </span>}From the Jayoti fact library · 40,000+ facts
      </p>
    </section>
  );
}
