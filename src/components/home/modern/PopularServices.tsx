"use client";

import Link from "next/link";
import { useMetro } from "@/lib/MetroContext";
import { useEffect, useState } from "react";

/** Icon map for category display names */
const CATEGORY_ICONS: Record<string, string> = {
  "Food & Grocery": "🍽️",
  "Kids & Learning": "📚",
  "Health & Wellness": "🏥",
  "Money, Legal & Documents": "⚖️",
  "Travel & India Connect": "✈️",
  "Wedding & Events": "💍",
  "Home & Daily Life": "🏠",
  "Electronics & Repair": "💻",
  "Real Estate": "🏡",
  "Beauty & Personal": "💇",
  "Faith & Community": "🕉️",
  "Education Institutes": "🎓",
};

/** Slug map for linking */
const CATEGORY_SLUGS: Record<string, string> = {
  "Food & Grocery": "food-grocery",
  "Kids & Learning": "kids-learning",
  "Health & Wellness": "health-wellness",
  "Money, Legal & Documents": "money-legal",
  "Travel & India Connect": "travel-india",
  "Wedding & Events": "wedding-events",
  "Home & Daily Life": "home-daily",
  "Electronics & Repair": "electronics",
  "Real Estate": "real-estate",
  "Beauty & Personal": "beauty",
  "Faith & Community": "faith-community",
  "Education Institutes": "education",
};

interface CategoryCount {
  name: string;
  count: number;
  icon: string;
  slug: string;
}

export default function PopularServices() {
  const { metro, metroLabel } = useMetro();
  const [categories, setCategories] = useState<CategoryCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url = metro
      ? `/api/v1/places/facets?metro=${metro}`
      : `/api/v1/places/facets?metro=all`;

    fetch(url)
      .then((r) => r.json())
      .then((json) => {
        if (json.data?.category) {
          const sorted = Object.entries(json.data.category as Record<string, number>)
            .sort(([, a], [, b]) => (b as number) - (a as number))
            .slice(0, 8)
            .map(([name, count]) => ({
              name,
              count: count as number,
              icon: CATEGORY_ICONS[name] || "📋",
              slug: CATEGORY_SLUGS[name] || name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            }));
          setCategories(sorted);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [metro]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[26px] font-[650]" style={{ letterSpacing: "-1px" }}>
          {metro ? `Popular in ${metroLabel}` : "Most popular services"}
        </h2>
        <Link href="/near-me" className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
          All services &rarr;
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-[14px] border px-4 py-3"
                style={{ borderColor: "var(--line)", background: "var(--surface)" }}
              >
                <div className="h-4 w-24 rounded" style={{ background: "var(--line)" }} />
                <div className="mt-2 h-3 w-16 rounded" style={{ background: "var(--line)" }} />
              </div>
            ))
          : categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/near-me?category=${cat.slug}${metro ? `&metro=${metro}` : ""}`}
                className="flex items-center gap-3 rounded-[14px] border px-4 py-3 transition-all hover:shadow-md"
                style={{ borderColor: "var(--line)", background: "var(--surface)" }}
              >
                <span className="text-[22px]">{cat.icon}</span>
                <div className="min-w-0">
                  <span className="block text-[13px] font-[650] leading-tight">{cat.name}</span>
                  <span className="block text-[10px] truncate" style={{ color: "var(--muted)" }}>
                    {cat.count} {cat.count === 1 ? "listing" : "listings"}
                  </span>
                </div>
              </Link>
            ))}
      </div>
    </div>
  );
}
