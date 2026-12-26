"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Fact {
  id: number;
  text: string;
  explanation?: string;
  category?: string;
}

const BUILT_IN_FACTS: Fact[] = [
  { id: 1, text: "A day on Venus is longer than its year.", explanation: "Venus takes about 243 Earth days to rotate once, but only about 225 to orbit the Sun.", category: "Space" },
  { id: 2, text: "Octopuses have three hearts.", explanation: "Two pump blood to the gills, and one circulates blood to the rest of the body.", category: "Animals" },
  { id: 3, text: "The Moon is slowly moving away from Earth.", explanation: "Laser measurements show it recedes by about 3.8 centimeters per year.", category: "Space" },
  { id: 4, text: "Honey never spoils.", explanation: "Archaeologists have found 3,000-year-old honey in Egyptian tombs that was still perfectly edible.", category: "Food" },
  { id: 5, text: "India has the world's largest postal network.", explanation: "With over 155,000 post offices, India Post serves the most locations of any postal system.", category: "India" },
  { id: 6, text: "Bananas are berries, but strawberries aren't.", explanation: "Botanically, bananas qualify as berries while strawberries are 'accessory fruits.'", category: "Science" },
  { id: 7, text: "The first email was sent in 1971.", explanation: "Ray Tomlinson sent the first network email and chose the @ symbol to separate user from computer.", category: "Technology" },
  { id: 8, text: "Sanskrit has 96 words for love.", explanation: "English has just one, while Sanskrit expresses the many nuances of love with distinct words.", category: "Language" },
  { id: 9, text: "Chess was invented in India.", explanation: "The game originated as 'Chaturanga' during the Gupta Empire around the 6th century.", category: "India" },
  { id: 10, text: "Water can boil and freeze at the same time.", explanation: "At the right pressure and temperature (the 'triple point'), water exists as solid, liquid, and gas simultaneously.", category: "Science" },
];

function getRandomBuiltIn(): Fact {
  return BUILT_IN_FACTS[Math.floor(Math.random() * BUILT_IN_FACTS.length)];
}

export default function FactsPanel() {
  const [fact, setFact] = useState<Fact>(BUILT_IN_FACTS[0]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Randomize on mount (client-side only)
    setFact(getRandomBuiltIn());
    // Try API first, fall back to built-in
    fetch("/api/facts/daily")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data) {
          const f = data.fact ?? data;
          if (f && f.text) setFact(f);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const nextFact = async () => {
    try {
      const res = await fetch("/api/facts/facts?random=1&limit=1");
      if (res.ok) {
        const data = await res.json();
        const facts = data.facts ?? data.data ?? [];
        if (facts.length && facts[0].text) {
          setFact(facts[0]);
          return;
        }
      }
    } catch {}
    // Fallback: cycle through built-in facts
    setFact(getRandomBuiltIn());
  };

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
        {fact.category && <span>{fact.category} · </span>}From the Jayoti fact library · 40,000+ facts
      </p>
    </section>
  );
}
