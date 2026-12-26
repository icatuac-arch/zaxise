"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Deal {
  id: string;
  product_name: string;
  brand?: string;
  retailer?: string;
  category?: string;
  product_url?: string;
  image_url?: string;
  price_current?: number;
  price_list?: number;
  discount_pct?: number;
  is_historical_low?: boolean;
  tier?: number;
}

export default function DealsPanel({ deals: propDeals }: { deals?: any[] }) {
  const [dealOfDay, setDealOfDay] = useState<Deal | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);

  useEffect(() => {
    fetch("/api/portal/top-deals")
      .then((r) => r.json())
      .then((d) => {
        if (d.deal_of_day) setDealOfDay(d.deal_of_day);
        setDeals((d.deals ?? []).slice(0, 3));
      })
      .catch(() => {});
  }, []);

  return (
    <section className="rounded-[22px] overflow-hidden" style={{ background: "var(--tint)" }}>
      {/* Deal of the Day hero */}
      {dealOfDay ? (
        <a
          href={dealOfDay.product_url || "/deals"}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          <div className="flex flex-col sm:flex-row">
            {dealOfDay.image_url && (
              <div className="sm:w-[180px] h-[160px] sm:h-auto shrink-0" style={{ background: "var(--surface)" }}>
                <img src={dealOfDay.image_url} alt={dealOfDay.product_name}
                  className="h-full w-full object-contain p-3" loading="lazy" />
              </div>
            )}
            <div className="flex-1 p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="rounded-full px-2 py-0.5 text-[10px] font-[700] text-white"
                  style={{ background: "var(--primary)" }}>DEAL OF THE DAY</span>
                {dealOfDay.is_historical_low && (
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-[700]"
                    style={{ background: "#F0FDF4", color: "#16a34a", border: "1px solid #bbf7d0" }}>LOWEST EVER</span>
                )}
              </div>
              <h3 className="text-[16px] font-[650] leading-snug line-clamp-2" style={{ color: "var(--ink)" }}>
                {dealOfDay.product_name}
              </h3>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-[22px] font-[800]" style={{ color: "var(--primary)" }}>${dealOfDay.price_current}</span>
                {dealOfDay.price_list && dealOfDay.price_list > (dealOfDay.price_current ?? 0) && (
                  <span className="text-[14px] line-through" style={{ color: "var(--muted)" }}>${dealOfDay.price_list}</span>
                )}
                {dealOfDay.discount_pct && dealOfDay.discount_pct > 0 && (
                  <span className="rounded-full px-1.5 py-0.5 text-[11px] font-[700]"
                    style={{ background: "var(--accent)", color: "var(--dark)" }}>
                    {Math.round(dealOfDay.discount_pct)}% off
                  </span>
                )}
              </div>
              <p className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>
                {dealOfDay.retailer}{dealOfDay.brand ? ` · ${dealOfDay.brand}` : ""}
              </p>
            </div>
          </div>
        </a>
      ) : (
        <div className="p-5">
          <h2 className="text-[20px] font-[650]" style={{ letterSpacing: "-0.8px" }}>Deals & savings</h2>
        </div>
      )}

      {deals.length > 0 && (
        <div className="border-t" style={{ borderColor: "var(--line)" }}>
          {deals.map((d) => (
            <a key={d.id} href={d.product_url || "/deals"} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 border-t px-5 py-3 transition-colors hover:bg-white/50"
              style={{ borderColor: "var(--line)" }}>
              {d.image_url && (
                <img src={d.image_url} alt={d.product_name}
                  className="h-[42px] w-[42px] shrink-0 rounded-lg object-contain"
                  style={{ background: "var(--surface)" }} loading="lazy" />
              )}
              <div className="min-w-0 flex-1">
                <strong className="block text-[13px] leading-snug line-clamp-1">{d.product_name}</strong>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[14px] font-[700]" style={{ color: "var(--primary)" }}>${d.price_current}</span>
                  {d.discount_pct && d.discount_pct > 0 && (
                    <span className="text-[11px] font-[600]" style={{ color: "var(--accent)" }}>{Math.round(d.discount_pct)}% off</span>
                  )}
                  {d.is_historical_low && (
                    <span className="text-[9px] font-[700]" style={{ color: "#16a34a" }}>LOW</span>
                  )}
                </div>
              </div>
            </a>
          ))}
        </div>
      )}

      <div className="border-t px-5 py-3" style={{ borderColor: "var(--line)" }}>
        <Link href="/deals" className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>All deals →</Link>
      </div>
    </section>
  );
}
