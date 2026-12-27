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

function formatCurrency(n: number | undefined) {
  if (n == null) return "";
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function savings(deal: Deal): number {
  if (!deal.price_list || !deal.price_current) return 0;
  return deal.price_list - deal.price_current;
}

/** Gradient placeholder when no image_url is available */
function ImagePlaceholder({ name, large }: { name: string; large?: boolean }) {
  return (
    <div
      className={`flex items-center justify-center ${large ? "h-full w-full" : "h-[48px] w-[48px] rounded-[10px]"}`}
      style={{
        background: "linear-gradient(135deg, var(--primary), var(--accent))",
      }}
    >
      <span
        className={`text-center leading-tight text-white/90 ${large ? "text-[14px] font-[600] px-6 line-clamp-3" : "text-[9px] font-[700] px-1 line-clamp-2"}`}
      >
        {name}
      </span>
    </div>
  );
}

function SavingsBadge({ amount }: { amount: number }) {
  if (amount <= 0) return null;
  return (
    <span
      className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-[700]"
      style={{ background: "#dcfce7", color: "#15803d" }}
    >
      Save {formatCurrency(amount)}
    </span>
  );
}

export default function DealsPanel({ deals: propDeals }: { deals?: any[] }) {
  const [dealOfDay, setDealOfDay] = useState<Deal | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [page, setPage] = useState(0);
  const [fading, setFading] = useState(false);

  const PAGE_SIZE = 3;
  const totalPages = Math.max(1, Math.ceil(deals.length / PAGE_SIZE));
  const visibleDeals = deals.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const goNext = () => setPage((p) => (p + 1) % totalPages);
  const goPrev = () => setPage((p) => (p - 1 + totalPages) % totalPages);

  // Auto-scroll deals every 15 seconds
  useEffect(() => {
    if (totalPages <= 1) return;
    const id = setInterval(goNext, 15000);
    return () => clearInterval(id);
  }, [totalPages]);

  // No flash — smooth transition via CSS only

  useEffect(() => {
    fetch("/api/portal/top-deals")
      .then((r) => r.json())
      .then((d) => {
        if (d.deal_of_day) setDealOfDay(d.deal_of_day);
        setDeals((d.deals ?? []).slice(0, 12));
      })
      .catch(() => {});
  }, []);

  return (
    <section
      className="rounded-[14px] overflow-hidden"
      style={{ background: "var(--surface)", border: "1px solid var(--line)" }}
    >
      {/* ── Deal of the Day hero ─────────────────────────────── */}
      {dealOfDay ? (
        <a
          href={dealOfDay.product_url || "/deals"}
          target="_blank"
          rel="noopener noreferrer"
          className="block group"
        >
          <div className="relative">
            {/* Image area — large and prominent */}
            <div
              className="relative h-[220px] sm:h-[260px] overflow-hidden"
              style={{ background: "var(--tint)" }}
            >
              {dealOfDay.image_url ? (
                <img
                  src={dealOfDay.image_url}
                  alt={dealOfDay.product_name}
                  className="h-full w-full object-contain p-6 transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <ImagePlaceholder name={dealOfDay.product_name} large />
              )}

              {/* Top-left badge */}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <span
                  className="rounded-full px-2.5 py-1 text-[10px] font-[700] tracking-wide text-white shadow-sm"
                  style={{ background: "var(--primary)" }}
                >
                  DEAL OF THE DAY
                </span>
                {dealOfDay.is_historical_low && (
                  <span
                    className="rounded-full px-2.5 py-1 text-[10px] font-[700] tracking-wide shadow-sm"
                    style={{ background: "#dcfce7", color: "#15803d" }}
                  >
                    LOWEST EVER
                  </span>
                )}
              </div>

              {/* Discount circle — top right */}
              {dealOfDay.discount_pct && dealOfDay.discount_pct > 0 && (
                <div
                  className="absolute top-3 right-3 flex h-[52px] w-[52px] items-center justify-center rounded-full shadow-md"
                  style={{ background: "var(--accent)", color: "var(--dark)" }}
                >
                  <div className="text-center leading-none">
                    <span className="block text-[18px] font-[800]">
                      {Math.round(dealOfDay.discount_pct)}%
                    </span>
                    <span className="block text-[9px] font-[700] uppercase tracking-wider">off</span>
                  </div>
                </div>
              )}
            </div>

            {/* Info area */}
            <div className="p-4 pb-5">
              <h3
                className="text-[16px] font-[650] leading-snug line-clamp-2"
                style={{ color: "var(--ink)", fontFamily: "system-ui, sans-serif" }}
              >
                {dealOfDay.product_name}
              </h3>

              <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                <span className="text-[26px] font-[800]" style={{ color: "var(--primary)" }}>
                  {formatCurrency(dealOfDay.price_current)}
                </span>
                {dealOfDay.price_list != null &&
                  dealOfDay.price_list > (dealOfDay.price_current ?? 0) && (
                    <span
                      className="text-[14px] line-through"
                      style={{ color: "var(--muted)" }}
                    >
                      {formatCurrency(dealOfDay.price_list)}
                    </span>
                  )}
                <SavingsBadge amount={savings(dealOfDay)} />
              </div>

              <p className="mt-1.5 text-[12px]" style={{ color: "var(--muted)" }}>
                {dealOfDay.retailer}
                {dealOfDay.brand ? ` · ${dealOfDay.brand}` : ""}
                {dealOfDay.category ? ` · ${dealOfDay.category}` : ""}
              </p>
            </div>
          </div>
        </a>
      ) : (
        <div className="p-5">
          <h2
            className="text-[20px] font-[650]"
            style={{ color: "var(--ink)", fontFamily: "system-ui, sans-serif", letterSpacing: "-0.6px" }}
          >
            Deals & savings
          </h2>
        </div>
      )}

      {/* ── Supporting deals with scroll ───────────────────── */}
      {deals.length > 0 && (
        <div className="relative" style={{ borderTop: "1px solid var(--line)" }}>
          {totalPages > 1 && (
            <div className="absolute right-3 -top-1 z-10 flex items-center gap-1.5">
              <button onClick={goPrev} className="rounded-full p-1.5 shadow-sm transition-all hover:scale-110" style={{ background: "var(--primary)", color: "white" }} aria-label="Previous deals">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M15 18l-6-6 6-6"/></svg>
              </button>
              <span className="text-[11px] font-[650] tabular-nums" style={{ color: "var(--ink)" }}>{page + 1}/{totalPages}</span>
              <button onClick={goNext} className="rounded-full p-1.5 shadow-sm transition-all hover:scale-110" style={{ background: "var(--primary)", color: "white" }} aria-label="Next deals">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M9 18l6-6-6-6"/></svg>
              </button>
            </div>
          )}
          <div key={page} style={{ animation: "dealSlide 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)" }}>
          <style>{`@keyframes dealSlide { 0% { opacity: 0.3; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }`}</style>
          {visibleDeals.map((d, i) => (
            <a
              key={d.id}
              href={d.product_url || "/deals"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3 transition-colors group"
              style={{
                borderTop: i > 0 ? "1px solid var(--line)" : undefined,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--tint)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              {/* Image or gradient placeholder */}
              <div className="shrink-0">
                {d.image_url ? (
                  <img
                    src={d.image_url}
                    alt={d.product_name}
                    className="h-[48px] w-[48px] rounded-[10px] object-contain p-1"
                    style={{ background: "var(--tint)" }}
                    loading="lazy"
                  />
                ) : (
                  <ImagePlaceholder name={d.product_name} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <strong
                  className="block text-[13px] font-[600] leading-snug line-clamp-1"
                  style={{ color: "var(--ink)" }}
                >
                  {d.product_name}
                </strong>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span className="text-[15px] font-[700]" style={{ color: "var(--primary)" }}>
                    {formatCurrency(d.price_current)}
                  </span>
                  {d.price_list != null && d.price_list > (d.price_current ?? 0) && (
                    <span className="text-[12px] line-through" style={{ color: "var(--muted)" }}>
                      {formatCurrency(d.price_list)}
                    </span>
                  )}
                  {d.discount_pct != null && d.discount_pct > 0 && (
                    <span
                      className="text-[11px] font-[700] rounded-full px-1.5 py-0.5"
                      style={{ background: "var(--accent)", color: "var(--dark)" }}
                    >
                      {Math.round(d.discount_pct)}% off
                    </span>
                  )}
                  {d.is_historical_low && (
                    <span className="text-[9px] font-[700]" style={{ color: "#15803d" }}>
                      LOWEST
                    </span>
                  )}
                </div>
              </div>

              {/* Savings on the right side */}
              {savings(d) > 0 && (
                <div
                  className="shrink-0 text-right text-[11px] font-[600]"
                  style={{ color: "#15803d" }}
                >
                  Save
                  <br />
                  {formatCurrency(savings(d))}
                </div>
              )}
            </a>
          ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="px-4 py-3" style={{ borderTop: "1px solid var(--line)" }}>
        <Link
          href="/deals"
          className="text-[13px] font-[600] transition-opacity hover:opacity-70"
          style={{ color: "var(--primary)" }}
        >
          All deals →
        </Link>
      </div>
    </section>
  );
}
