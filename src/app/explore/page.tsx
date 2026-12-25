import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Explore — Culture, Science & Discovery | Jayoti",
  description: "Discover culture, knowledge and useful resources beyond the everyday.",
};

const SECTIONS = [
  {
    title: "Did You Know",
    desc: "40,000+ facts across every topic imaginable. Quiz yourself, explore by category, or just be surprised.",
    href: "/facts",
    icon: "💡",
    links: [
      { label: "Browse facts", href: "/facts/browse" },
      { label: "Daily fact", href: "/facts/daily" },
      { label: "Fact quiz", href: "/facts/quiz" },
      { label: "Jeopardy", href: "/facts/jeopardy" },
    ],
  },
  {
    title: "Time & Space",
    desc: "World clocks, ISS tracker, NASA picture of the day, eclipses, moon phases, space launches and more.",
    href: "/time",
    icon: "🔭",
    links: [
      { label: "World clock", href: "/time/world-clock" },
      { label: "ISS tracker", href: "/time/iss-tracker" },
      { label: "Moon phases", href: "/time/full-moon" },
      { label: "Space launches", href: "/time/launches" },
    ],
  },
  {
    title: "Social Media Tools",
    desc: "Schedule posts, track analytics, manage all your social accounts. Free tools for creators and businesses.",
    href: "/social",
    icon: "📱",
    links: [
      { label: "Dashboard", href: "/social/dashboard" },
      { label: "Scheduler", href: "/social/scheduler" },
      { label: "AI writer", href: "/social/ai-writer" },
      { label: "Analytics", href: "/social/analytics" },
    ],
  },
  {
    title: "Travel",
    desc: "Destinations, vegetarian food guides, family-friendly itineraries, packing lists and trip planning tools.",
    href: "/travel",
    icon: "✈️",
    links: [
      { label: "Destinations", href: "/travel/destinations" },
      { label: "USA to India", href: "/travel/usa-to-india" },
      { label: "Packing list", href: "/travel/packing-list" },
      { label: "Budget calculator", href: "/travel/travel-cost" },
    ],
  },
  {
    title: "Media Tools",
    desc: "PDF merge, image editing, background removal, QR codes, and 47 more browser-based utilities.",
    href: "/tools",
    icon: "🛠️",
    links: [
      { label: "PDF merge", href: "/tools/pdf-merge" },
      { label: "Image resize", href: "/tools/image-resize" },
      { label: "QR generator", href: "/tools/qr-generator" },
      { label: "All 47 tools", href: "/tools" },
    ],
  },
  {
    title: "Calculators",
    desc: "36 calculators for finance, health, math, science, cooking and everyday life.",
    href: "/calc",
    icon: "🧮",
    links: [
      { label: "Home loan", href: "/calc/home-loan" },
      { label: "BMI", href: "/calc/bmi" },
      { label: "Tip calculator", href: "/calc/tip" },
      { label: "All 36 calculators", href: "/calc" },
    ],
  },
  {
    title: "Deals & Savings",
    desc: "Curated technology deals, price tracking, and community-sourced offers.",
    href: "/deals",
    icon: "🏷️",
    links: [
      { label: "Today's deals", href: "/deals" },
      { label: "Community deals", href: "/deals-community" },
    ],
  },
  {
    title: "Rent or Buy",
    desc: "Full housing affordability analysis with mortgage comparison, closing costs, and local market data.",
    href: "/rent-or-buy",
    icon: "🏠",
    links: [
      { label: "Calculator", href: "/rent-or-buy" },
      { label: "Affordability", href: "/rent-or-buy/affordability" },
      { label: "First-time buyer", href: "/rent-or-buy/first-time-buyer" },
    ],
  },
];

export default function ExplorePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Stay curious. Stay connected.
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Discover culture, knowledge and useful resources beyond the everyday.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => (
          <section
            key={s.href}
            className="group rounded-[20px] border p-6 transition-all hover:shadow-lg"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <span className="text-[28px]">{s.icon}</span>
            <Link href={s.href}>
              <h2 className="mt-3 text-[20px] font-[650]" style={{ letterSpacing: "-0.6px" }}>{s.title}</h2>
            </Link>
            <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>{s.desc}</p>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
              {s.links.map((l) => (
                <Link key={l.href} href={l.href} className="text-[12px] font-[600]" style={{ color: "var(--primary)" }}>
                  {l.label}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
