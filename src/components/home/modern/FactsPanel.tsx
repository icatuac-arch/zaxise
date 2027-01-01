"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";

interface Fact {
  text: string;
  explanation?: string;
  category?: string;
}

/** Font size steps down by text length — card never grows */
function factFontClass(len: number): string {
  if (len <= 80) return "text-[clamp(26px,3.2vw,36px)] leading-[1.1] font-[650]";   // SHORT
  if (len <= 160) return "text-[clamp(20px,2.4vw,28px)] leading-[1.15] font-[600]";  // MEDIUM
  return "text-[clamp(14px,1.6vw,18px)] leading-[1.35] font-[500]";                  // LONG
}

/** Max lines before clamp */
function factMaxLines(len: number): number {
  if (len <= 80) return 6;
  if (len <= 160) return 5;
  return 7;
}

export default function FactsPanel() {
  const [fact, setFact] = useState<Fact | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [showModal, setShowModal] = useState(false);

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
    setFact({ text: "A day on Venus is longer than its year.", explanation: "Venus takes about 243 Earth days to rotate once, but only 225 to orbit the Sun.", category: "Space" });
    setLoaded(true);
  }, []);

  useEffect(() => { fetchRandom(); }, [fetchRandom]);

  const textLen = fact?.text?.length || 0;
  const isLong = textLen > 160;
  const needsClamp = isLong;

  return (
    <>
      <section
        className="relative flex flex-col overflow-hidden rounded-[24px]"
        style={{
          height: "clamp(340px, 38vw, 420px)",
          background: "radial-gradient(ellipse at 85% 20%, var(--accent) 0%, color-mix(in srgb, var(--dark) 70%, black) 24%, var(--dark) 60%, color-mix(in srgb, var(--dark) 90%, black) 100%)",
          color: "white",
          isolation: "isolate",
        }}
      >
        {/* Decorative orb */}
        <div
          className="absolute right-5 top-4 h-[110px] w-[110px] rounded-full"
          style={{
            background: "radial-gradient(circle at 34% 30%, var(--accent), color-mix(in srgb, var(--accent) 50%, var(--dark)) 55%, var(--dark) 85%)",
            boxShadow: "0 0 45px color-mix(in srgb, var(--accent) 25%, transparent)",
            zIndex: -1,
          }}
        />

        {/* Content area — fixed padding, flex-1 for text */}
        <div className="flex flex-1 flex-col justify-between p-[24px] pb-[20px]">
          {/* Header */}
          <div className="mb-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: "var(--accent)" }} />
              <span className="text-[10px] font-[700] uppercase tracking-[1.4px]" style={{ color: "var(--accent)" }}>
                The Jayoti Daily Discovery
              </span>
            </div>
            <h2 className="mt-1 text-[14px] font-[650]">Did you know?</h2>
            <div className="mt-1 h-[2px] w-8 rounded-full" style={{ background: "var(--accent)" }} />
          </div>

          {/* Fact text — font steps down, clamped */}
          {loaded && fact ? (
            <div className="flex-1 flex flex-col justify-center min-h-0">
              <div
                className={`${factFontClass(textLen)} overflow-hidden`}
                style={{
                  letterSpacing: textLen <= 80 ? "-1.2px" : textLen <= 160 ? "-0.6px" : "-0.2px",
                  display: "-webkit-box",
                  WebkitLineClamp: factMaxLines(textLen),
                  WebkitBoxOrient: "vertical" as const,
                }}
              >
                {fact.text}
              </div>
              {needsClamp && (
                <button
                  onClick={() => setShowModal(true)}
                  className="mt-1 self-start text-[13px] font-[600]"
                  style={{ color: "var(--accent)" }}
                >
                  Read more &gt;
                </button>
              )}
            </div>
          ) : (
            <div className="flex-1 flex items-center">
              <div className="h-6 w-3/4 rounded bg-white/10 animate-pulse" />
            </div>
          )}

          {/* Footer — category + buttons */}
          <div className="mt-auto pt-3">
            <div className="flex items-center gap-2 mb-3">
              {fact?.category && (
                <span className="rounded-full border px-3 py-1 text-[11px] font-[600]" style={{ borderColor: "var(--accent)", color: "var(--accent)" }}>
                  {fact.category}
                </span>
              )}
              <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.45)" }}>42,000+ facts</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchRandom}
                className="rounded-full px-[18px] py-[10px] text-[13px] font-[650]"
                style={{ background: "white", color: "var(--dark)", border: "none", cursor: "pointer" }}
              >
                Surprise me
              </button>
              <Link href="/facts" className="text-[13px] font-[600]" style={{ color: "white" }}>
                Explore more &gt;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Modal for full fact — navy card, X icon, Escape closes */}
      {showModal && fact && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)" }}
          onClick={() => setShowModal(false)}
          onKeyDown={(e) => { if (e.key === "Escape") setShowModal(false); }}
          tabIndex={-1}
          ref={(el) => el?.focus()}
        >
          <div
            className="relative max-w-lg w-full rounded-2xl p-6 max-h-[80vh] overflow-y-auto"
            style={{ background: "var(--dark)", color: "white" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-lg"
              style={{ background: "rgba(255,255,255,0.1)", color: "white" }}
              aria-label="Close"
            >
              ×
            </button>
            {fact.category && (
              <span className="text-xs font-bold uppercase tracking-wide px-2 py-1 rounded-full mb-3 inline-block" style={{ background: "rgba(255,255,255,0.1)", color: "var(--accent)" }}>
                {fact.category}
              </span>
            )}
            <p className="text-lg font-semibold leading-relaxed mb-4 pr-8">{fact.text}</p>
            {fact.explanation && (
              <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.7)" }}>{fact.explanation}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
