import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Indian Temples & Spiritual Centers in America | Near Me | Jayoti",
  description: "Find Hindu temples, Jain derasars, Sikh gurdwaras, and other Indian spiritual centers near you.",
};

const TYPES = [
  {
    type: "Hindu Temples",
    icon: "🕉️",
    desc: "BAPS Swaminarayan, ISKCON, Sri Venkateswara, and regional temples. Most welcome visitors of all backgrounds.",
    searchTip: "Search: 'Hindu temple near me' or 'BAPS mandir [city]'",
    major: ["BAPS Swaminarayan (nationwide)", "ISKCON (Hare Krishna, nationwide)", "Sri Venkateswara (Tirumala-style, multiple cities)", "Meenakshi Temple, Houston", "Hindu Temple of Minnesota"],
  },
  {
    type: "Jain Temples (Derasars)",
    icon: "☸️",
    desc: "Jain centers with regular puja, pathshala (Sunday school), and community events. Strict vegetarian prasad.",
    searchTip: "Search: 'Jain temple near me' or 'Jain center [city]'",
    major: ["Jain Center of America, New York", "Jain Society of Metropolitan Washington", "Jain Center of Southern California", "Jain Society of Houston"],
  },
  {
    type: "Sikh Gurdwaras",
    icon: "🪯",
    desc: "Open to everyone. Free langar (community kitchen) meal for all visitors. No appointment needed.",
    searchTip: "Search: 'Gurdwara near me' or 'Sikh temple [city]'",
    major: ["Gurdwara Sahib of San Jose", "Bhai Sahib Gurdwara, Los Angeles", "Sikh Center of New York", "Gurdwara Sahib of Fremont"],
  },
  {
    type: "Buddhist Centers",
    icon: "☸️",
    desc: "Vipassana centers, Tibetan Buddhist temples, and meditation groups. Many offer free meditation sessions.",
    searchTip: "Search: 'Buddhist temple near me' or 'Vipassana center [city]'",
    major: ["Dhamma.org (Vipassana centers)", "Chuang Yen Monastery, New York", "Hsi Lai Temple, Los Angeles"],
  },
];

export default function TemplesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/near-me" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Near Me
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Temples & spiritual centers
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Find Hindu temples, Jain derasars, Sikh gurdwaras, and other Indian spiritual centers across America.
      </p>

      <div className="mt-8 space-y-6">
        {TYPES.map((t) => (
          <section key={t.type} className="rounded-[18px] border p-6"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[28px]">{t.icon}</span>
              <h2 className="text-[22px] font-[650]" style={{ letterSpacing: "-0.8px" }}>{t.type}</h2>
            </div>
            <p className="text-[14px] mb-3" style={{ color: "var(--muted)" }}>{t.desc}</p>

            <div className="mb-3 rounded-lg px-3 py-2 text-[13px]" style={{ background: "var(--tint)", color: "var(--primary)" }}>
              🔍 {t.searchTip}
            </div>

            <h3 className="text-[13px] font-[650] mb-2" style={{ color: "var(--muted)" }}>Notable centers</h3>
            <ul className="space-y-1">
              {t.major.map((m) => (
                <li key={m} className="flex items-center gap-2 text-[14px]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--primary)" }} />
                  {m}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-8 rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <h3 className="text-[16px] font-[650] mb-2">Visiting tips</h3>
        <ul className="space-y-1.5 text-[14px]" style={{ color: "var(--muted)" }}>
          <li>Remove shoes before entering (shoe racks usually provided)</li>
          <li>Dress modestly — cover shoulders and knees</li>
          <li>Head covering may be required at Gurdwaras (scarves available)</li>
          <li>Photography rules vary — ask before taking photos</li>
          <li>Donations are appreciated but not required</li>
          <li>Most temples have community events, classes, and festivals open to all</li>
        </ul>
      </div>

      <p className="mt-6 text-[12px]" style={{ color: "var(--muted)" }}>
        This is a general guide. Temple locations, timings, and services change.
        Always call ahead or check the temple&apos;s website before visiting.
      </p>
    </div>
  );
}
