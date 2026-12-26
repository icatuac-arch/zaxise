"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Deal {
  id: string;
  title: string;
  category?: string;
  current_price?: number;
  currency?: string;
}

const ICONS = ["💻", "🎧", "📱"];
const CATEGORIES = [
  { icon: "💻", label: "Laptops & computers", sub: "Compare current offers" },
  { icon: "🎧", label: "Audio & accessories", sub: "Explore savings" },
  { icon: "📱", label: "Phones & tablets", sub: "Browse deals" },
];

export default function DealsPanel({ deals: propDeals }: { deals?: any[] }) {
  const [deals, setDeals] = useState<Deal[]>([]);

  useEffect(() => {
    // Use prop data if available, otherwise fetch
    if (propDeals && propDeals.length > 0) {
      setDeals(propDeals.slice(0, 3).map((item: any) => ({
        id: item.id || String(Math.random()),
        title: item.product_name || item.title || "Deal",
        category: item.category,
        current_price: item.price_current || item.current_price,
        currency: "$",
      })));
      return;
    }
    fetch("/api/portal/top-deals")
      .then((r) => r.json())
      .then((d) => {
        const raw = (d.deals ?? d.data ?? []).slice(0, 3);
        setDeals(raw.map((item: Record<string, unknown>) => ({
          id: item.id || String(Math.random()),
          title: item.product_name || item.title || "Deal",
          category: item.category,
          current_price: item.price_current || item.current_price,
          currency: "$",
        })));
      })
      .catch(() => {});
  }, []);

  return (
    <section className="rounded-[22px] p-[26px]" style={{ background: "var(--tint)" }}>
      <h2 className="text-[20px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Deals & savings</h2>

      {deals.length > 0
        ? deals.map((d, i) => (
            <div
              key={d.id}
              className="flex items-center gap-3 border-t py-3"
              style={{ borderColor: "var(--line)" }}
            >
              <span
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg text-[21px]"
                style={{ background: "var(--surface)" }}
              >
                {ICONS[i % 3]}
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block text-[14px]">{d.title}</strong>
                {d.current_price && (
                  <small style={{ color: "var(--muted)" }}>
                    {d.currency || "$"}{d.current_price}
                  </small>
                )}
              </div>
            </div>
          ))
        : CATEGORIES.map((c) => (
            <div
              key={c.label}
              className="flex items-center gap-3 border-t py-3"
              style={{ borderColor: "var(--line)" }}
            >
              <span
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg text-[21px]"
                style={{ background: "var(--surface)" }}
              >
                {c.icon}
              </span>
              <div>
                <strong className="block text-[14px]">{c.label}</strong>
                <small style={{ color: "var(--muted)" }}>{c.sub}</small>
              </div>
            </div>
          ))}

      <Link href="/deals" className="mt-3 inline-block text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
        All deals →
      </Link>
    </section>
  );
}
