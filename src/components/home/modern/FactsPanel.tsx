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
  { id: 11, text: "The number zero was invented in India.", explanation: "The concept of zero as a number was first formalized by Brahmagupta in 628 AD.", category: "India" },
  { id: 12, text: "A group of flamingos is called a 'flamboyance.'", explanation: "Other fun collective nouns: a parliament of owls, a murder of crows, a bloom of jellyfish.", category: "Animals" },
  { id: 13, text: "Your body has more bacteria than human cells.", explanation: "An estimated 38 trillion bacteria live in and on the human body — slightly more than human cells.", category: "Science" },
  { id: 14, text: "India's Kumbh Mela is visible from space.", explanation: "The gathering of over 100 million people at the Kumbh Mela creates a visible pattern from satellites.", category: "India" },
  { id: 15, text: "The world's oldest known recipe is for beer.", explanation: "A 4,000-year-old Sumerian recipe for brewing beer was found on a clay tablet.", category: "History" },
  { id: 16, text: "Trees can communicate through underground networks.", explanation: "Known as the 'Wood Wide Web,' trees share nutrients and signals through fungal networks.", category: "Nature" },
  { id: 17, text: "India produces the most films in the world.", explanation: "Indian cinema produces over 1,800 films per year — more than Hollywood and Nollywood combined.", category: "India" },
  { id: 18, text: "An octopus has blue blood.", explanation: "Octopus blood contains copper-based hemocyanin instead of iron-based hemoglobin, making it blue.", category: "Animals" },
  { id: 19, text: "The shortest war lasted 38 minutes.", explanation: "The Anglo-Zanzibar War of 1896 ended after the British bombarded the palace for 38 minutes.", category: "History" },
  { id: 20, text: "Yoga is over 5,000 years old.", explanation: "Archaeological evidence of yoga postures dates back to 3000 BCE in the Indus Valley Civilization.", category: "India" },
];

/** Simple hash to get a stable index from a numeric seed */
function seededIndex(seed: number, max: number): number {
  let h = seed;
  h = ((h >>> 16) ^ h) * 0x45d9f3b;
  h = ((h >>> 16) ^ h) * 0x45d9f3b;
  h = (h >>> 16) ^ h;
  return Math.abs(h) % max;
}

/** Returns the same fact for the entire calendar day */
function getDailyBuiltIn(): Fact {
  const daySeed = Math.floor(Date.now() / 86400000);
  return BUILT_IN_FACTS[seededIndex(daySeed, BUILT_IN_FACTS.length)];
}

function getRandomBuiltIn(): Fact {
  return BUILT_IN_FACTS[Math.floor(Math.random() * BUILT_IN_FACTS.length)];
}

export default function FactsPanel() {
  const [fact, setFact] = useState<Fact>(BUILT_IN_FACTS[0]);
  const [loading, setLoading] = useState(true);

  // Fetch a short, punchy fact (try up to 5 times for one under 160 chars)
  const fetchShortFact = async (attempts = 5): Promise<void> => {
    for (let i = 0; i < attempts; i++) {
      try {
        const res = await fetch(`/api/facts/facts?random=true&limit=1&_=${Date.now()}-${i}`);
        if (res.ok) {
          const data = await res.json();
          const f = data.fact ?? (data.facts ?? data.data ?? [])[0];
          if (f && f.text && f.text.length <= 160) {
            setFact(f);
            return;
          }
        }
      } catch {}
    }
    // All attempts returned long facts — use a built-in
    setFact(getRandomBuiltIn());
  };

  useEffect(() => {
    // Always start with a random built-in (truly random, not date-seeded)
    setFact(getRandomBuiltIn());
    // Then try to fetch from the 42K+ library with cache-bust
    fetchShortFact().finally(() => setLoading(false));
  }, []);

  const nextFact = () => fetchShortFact(5);

  return (
    <section
      className="relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[24px] p-[30px] pt-[40px]"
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
        className="mb-3 font-[650] leading-[1.12]"
        style={{
          letterSpacing: "-1.7px",
          maxWidth: 470,
          fontSize: "clamp(28px,3.5vw,43px)",
        }}
      >
        {fact.text}
      </h3>
      {fact.explanation && fact.text.length < 100 && (
        <p className="mb-3 max-w-[420px] text-[14px] line-clamp-2" style={{ color: "rgba(255,255,255,0.8)" }}>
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
