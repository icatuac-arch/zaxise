import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Indian Music, Dance & Language Classes | Near Me | Jayoti",
  description: "Find Indian classical music, Bollywood dance, language classes, yoga, and cultural enrichment programs near you.",
};

const CATEGORIES = [
  {
    name: "Classical Music",
    icon: "🎵",
    types: [
      { style: "Hindustani vocal", desc: "North Indian classical — ragas, taal, bandish. Teachers often trained at Gandharva Mahavidyalaya or Bhatkhande." },
      { style: "Carnatic vocal", desc: "South Indian classical — kritis, varnam, alapana. Strong tradition in Telugu, Tamil, Kannada communities." },
      { style: "Tabla", desc: "Percussion. Many teachers in metros. Group and individual classes available." },
      { style: "Sitar / Veena", desc: "String instruments. Less common — may need to travel or learn online." },
      { style: "Harmonium", desc: "Popular for bhajan accompaniment. Many temple-based teachers." },
      { style: "Flute (Bansuri)", desc: "Indian bamboo flute. Niche but available in larger metros." },
    ],
    findTip: 'Search "[instrument] classes [city]" or ask at your local temple.',
  },
  {
    name: "Dance",
    icon: "💃",
    types: [
      { style: "Bharatanatyam", desc: "Classical South Indian dance. Many schools across the US. Arangetram (debut) is a major milestone." },
      { style: "Kathak", desc: "North Indian classical dance. Expressive storytelling through footwork and spins." },
      { style: "Kuchipudi", desc: "Telugu classical dance. Available in areas with Telugu communities." },
      { style: "Odissi", desc: "Classical dance from Odisha. Growing presence in US metros." },
      { style: "Bollywood dance", desc: "Popular fusion style. Fun, high-energy. Many studios offer classes for all ages." },
      { style: "Garba / Raas", desc: "Gujarati folk dance. Huge during Navratri. Many community groups practice year-round." },
    ],
    findTip: 'Search "[dance style] classes [city]" or check community center bulletins.',
  },
  {
    name: "Languages",
    icon: "📝",
    types: [
      { style: "Hindi", desc: "Most widely available. Weekend schools, online tutors, Duolingo." },
      { style: "Telugu / Tamil / Kannada", desc: "Weekend schools run by regional associations. Check TANA, FeTNA chapters." },
      { style: "Gujarati / Marathi", desc: "Community-run weekend classes. Often at temples or community centers." },
      { style: "Sanskrit", desc: "Available through Chinmaya Mission, Arya Samaj, and some universities." },
      { style: "Punjabi / Urdu", desc: "Gurdwara-based Punjabi classes. Urdu through community organizations." },
    ],
    findTip: "Ask at your temple, regional association, or search Facebook groups.",
  },
  {
    name: "Other Enrichment",
    icon: "🧘",
    types: [
      { style: "Yoga", desc: "Widely available everywhere. Indian-style yoga (not just fitness) at some studios and ashrams." },
      { style: "Meditation / Vipassana", desc: "Free 10-day Vipassana retreats at dhamma.org. Art of Living courses widely available." },
      { style: "Math enrichment (Kumon, Mathnasium)", desc: "Popular among Indian families. Supplementary math programs for K-12." },
      { style: "Chess", desc: "Many Indian kids excel. Local chess clubs and online platforms (chess.com, lichess)." },
      { style: "Cricket", desc: "Growing rapidly. Local cricket clubs and leagues in most metros." },
    ],
    findTip: "Check community centers, YMCAs, and local sports leagues.",
  },
];

export default function ClassesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/near-me" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Near Me
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Music, dance & classes
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Find Indian classical music, dance, language, and enrichment programs for all ages.
      </p>

      <div className="mt-8 space-y-8">
        {CATEGORIES.map((cat) => (
          <section key={cat.name}>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-[28px]">{cat.icon}</span>
              <h2 className="text-[24px] font-[650]" style={{ letterSpacing: "-0.8px" }}>{cat.name}</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {cat.types.map((t) => (
                <div key={t.style} className="rounded-[14px] border p-4"
                  style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
                  <h3 className="text-[15px] font-[650]">{t.style}</h3>
                  <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{t.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-lg px-3 py-2 text-[13px]" style={{ background: "var(--tint)", color: "var(--primary)" }}>
              🔍 {cat.findTip}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8 rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <h3 className="text-[15px] font-[650] mb-2">Online alternatives</h3>
        <ul className="space-y-1.5 text-[14px]" style={{ color: "var(--muted)" }}>
          <li>iPassio — online Indian music and dance classes with professional teachers</li>
          <li>SaPa (Society for Promotion of Indian Classical Music) — structured curriculum</li>
          <li>YouTube — free lessons for many instruments and dance styles</li>
          <li>Duolingo — Hindi and other languages</li>
        </ul>
      </div>

      <p className="mt-6 text-[12px]" style={{ color: "var(--muted)" }}>
        Class availability varies by location. Jayoti does not endorse specific teachers or programs.
      </p>
    </div>
  );
}
