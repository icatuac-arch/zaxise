import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Near Me — Indian Businesses & Services | Jayoti",
  description: "Discover Indian businesses, cultural groups, food and events in your metro area.",
};

const CATEGORIES = [
  { icon: "🛒", label: "Groceries", desc: "Indian grocery stores near you", href: "/near-me/groceries" },
  { icon: "🍽️", label: "Restaurants", desc: "Indian dining & vegetarian options", href: "/near-me/veg-food" },
  { icon: "🕉️", label: "Temples", desc: "Temples and spiritual centers", href: "/near-me/temples" },
  { icon: "🎵", label: "Classes", desc: "Music, dance & language classes", href: "/near-me/classes" },
  { icon: "🔧", label: "Services", desc: "Immigration, tax & professional services", href: "/near-me/professionals" },
  { icon: "👥", label: "Community", desc: "Associations & cultural organizations", href: "/near-me/associations" },
];

export default function NearMePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Find your community.
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Discover Indian businesses, cultural groups, food and events in your metro.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c) => (
          <Link
            key={c.label}
            href={c.href || "/classifieds"}
            className="flex items-start gap-4 rounded-[18px] border p-5 transition-all hover:shadow-md"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <span className="text-[28px]">{c.icon}</span>
            <div>
              <h3 className="text-[17px] font-[650]">{c.label}</h3>
              <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{c.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-[18px] p-6" style={{ background: "var(--tint)" }}>
        <h2 className="text-[22px] font-[650] mb-2" style={{ letterSpacing: "-0.8px" }}>
          Coming up near you
        </h2>
        <p className="text-[14px] mb-4" style={{ color: "var(--muted)" }}>
          Upcoming Indian events, concerts, festivals and community gatherings.
        </p>
        <div className="flex gap-3">
          <a
            href="https://indianprograms.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full px-5 py-2.5 text-[13px] font-[650] text-white"
            style={{ background: "var(--primary)" }}
          >
            Browse events ↗
          </a>
          <Link
            href="/classifieds"
            className="rounded-full border px-5 py-2.5 text-[13px] font-[650]"
            style={{ borderColor: "var(--line)", color: "var(--ink)" }}
          >
            Find local services
          </Link>
        </div>
      </div>
    </div>
  );
}
