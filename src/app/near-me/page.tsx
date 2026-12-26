"use client";

import Link from "next/link";
import { useMetro } from "@/lib/MetroContext";
import { useEffect, useState } from "react";

interface CategoryCard {
  icon: string;
  label: string;
  desc: string;
  href: string;
  apiCategory: string;
}

const CATEGORIES: CategoryCard[] = [
  { icon: "🛒", label: "Groceries", desc: "Indian grocery stores near you", href: "/near-me/groceries", apiCategory: "food-grocery" },
  { icon: "🍽️", label: "Restaurants", desc: "Indian dining & vegetarian options", href: "/near-me/veg-food", apiCategory: "food-grocery" },
  { icon: "🕉️", label: "Temples", desc: "Temples and spiritual centers", href: "/near-me/temples", apiCategory: "culture-faith" },
  { icon: "🎵", label: "Classes", desc: "Music, dance & language classes", href: "/near-me/classes", apiCategory: "learning" },
  { icon: "🔧", label: "Services", desc: "Immigration, tax & professional services", href: "/near-me/professionals", apiCategory: "professional" },
  { icon: "👥", label: "Community", desc: "Associations & cultural organizations", href: "/near-me/associations", apiCategory: "community" },
];

export default function NearMePage() {
  const { metro, metroLabel } = useMetro();
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!metro) {
      setCounts({});
      return;
    }
    // Fetch counts for each unique category
    const uniqueCats = [...new Set(CATEGORIES.map((c) => c.apiCategory))];
    uniqueCats.forEach(async (cat) => {
      try {
        const res = await fetch(`/api/v1/places?metro=${metro}&category=${cat}&limit=1`);
        const json = await res.json();
        if (json.meta?.total != null) {
          setCounts((prev) => ({ ...prev, [cat]: json.meta.total }));
        }
      } catch {
        // silent
      }
    });
  }, [metro]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1
        className="text-[34px] font-[700]"
        style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}
      >
        {metro ? `Find your community in ${metroLabel}.` : "Find your community."}
      </h1>
      <p
        className="mt-2 max-w-xl text-[16px]"
        style={{ color: "var(--muted)" }}
      >
        {metro
          ? `Discover Indian businesses, temples, classes, and services in ${metroLabel}.`
          : "Select a metro area to discover Indian businesses, cultural groups, and services near you."}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="flex items-start gap-4 rounded-[18px] border p-5 transition-all hover:shadow-md"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <span className="text-[28px]">{c.icon}</span>
            <div className="min-w-0">
              <h2 className="text-[17px] font-[650]">{c.label}</h2>
              <p
                className="mt-1 text-[13px]"
                style={{ color: "var(--muted)" }}
              >
                {c.desc}
              </p>
              {metro && counts[c.apiCategory] != null && (
                <p
                  className="mt-1.5 text-[12px] font-[600]"
                  style={{ color: "var(--primary)" }}
                >
                  {counts[c.apiCategory]} listings
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Events callout */}
      <div
        className="mt-10 rounded-[18px] p-6"
        style={{ background: "var(--tint)" }}
      >
        <h2
          className="text-[22px] font-[650] mb-2"
          style={{ letterSpacing: "-0.8px" }}
        >
          Coming up near you
        </h2>
        <p
          className="text-[14px] mb-4"
          style={{ color: "var(--muted)" }}
        >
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
            Browse events
          </a>
          <Link
            href="/classifieds"
            className="rounded-full border px-5 py-2.5 text-[13px] font-[650]"
            style={{ borderColor: "var(--line)", color: "var(--ink)" }}
          >
            All classifieds
          </Link>
        </div>
      </div>
    </div>
  );
}
