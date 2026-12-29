"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useMetro } from "@/lib/MetroContext";

interface HousingData {
  median_home_price: number;
  avg_mortgage_rate: number;
  avg_rent_1br?: number;
  avg_rent_2br: number;
  avg_rent_3br?: number;
  price_to_rent_ratio: number;
  yoy_price_change?: number;
  median_days_on_market?: number;
  inventory_months?: number;
  median_household_income?: number;
  affordability_income?: number;
  avg_down_payment_pct?: number;
  new_listings_mom?: number;
  updated_at?: string;
  source?: string;
}

export default function RentOrBuyMini() {
  const { metro, metroLabel } = useMetro();
  const [rent, setRent] = useState(3000);
  const [price, setPrice] = useState(750000);
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(6);
  const [result, setResult] = useState<string | null>(null);
  const [housing, setHousing] = useState<HousingData | null>(null);
  const [insights, setInsights] = useState<Array<{ type: string; text: string; source?: string }>>([]);

  useEffect(() => {
    const url = metro ? `/api/v1/housing?metro=${metro}` : `/api/v1/housing`;
    fetch(url)
      .then(r => r.json())
      .then(d => { if (d.data) setHousing(d.data); })
      .catch(() => {});

    // Fetch rotating insights
    const insightsUrl = metro ? `/api/v1/housing-insights?metro=${metro}` : `/api/v1/housing-insights`;
    fetch(insightsUrl)
      .then(r => r.json())
      .then(d => { if (d.insights?.length) setInsights(d.insights); })
      .catch(() => {});
  }, [metro]);

  const calculate = (e?: React.FormEvent) => {
    e?.preventDefault();
    const loan = price * (1 - down / 100);
    const r = rate / 1200;
    const monthly = (r ? (loan * r) / (1 - Math.pow(1 + r, -360)) : loan / 360) + price * 0.022 / 12;
    setResult(`Rent $${rent.toLocaleString()}  ·  Own ~$${Math.round(monthly).toLocaleString()}/mo`);
  };

  return (
    <section className="rounded-[22px] p-[26px]" style={{ background: "var(--tint)" }}>
      <h2 className="text-[20px] font-[650] mb-1" style={{ letterSpacing: "-0.8px" }}>Rent or buy?</h2>
      <p className="text-[12px] mb-4" style={{ color: "var(--muted)" }}>
        Compare monthly rent with estimated ownership outlay.
      </p>
      <form onSubmit={calculate}>
        <div className="grid grid-cols-2 gap-3">
          <label htmlFor="rob-rent" className="text-[13px]">
            Monthly rent ($)
            <input
              id="rob-rent"
              type="number"
              min={0}
              value={rent}
              onChange={(e) => setRent(+e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2.5 text-[14px] outline-none"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            />
          </label>
          <label htmlFor="rob-price" className="text-[13px]">
            Home price ($)
            <input
              id="rob-price"
              type="number"
              min={1}
              value={price}
              onChange={(e) => setPrice(+e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2.5 text-[14px] outline-none"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            />
          </label>
          <label htmlFor="rob-down" className="text-[13px]">
            Down payment (%)
            <input
              id="rob-down"
              type="number"
              min={0}
              max={100}
              value={down}
              onChange={(e) => setDown(+e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2.5 text-[14px] outline-none"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            />
          </label>
          <label htmlFor="rob-rate" className="text-[13px]">
            Interest rate (%)
            <input
              id="rob-rate"
              type="number"
              min={0}
              max={30}
              step={0.1}
              value={rate}
              onChange={(e) => setRate(+e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2.5 text-[14px] outline-none"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            />
          </label>
        </div>
        {result && (
          <output className="mt-3 block text-[16px] font-[700]" style={{ color: "var(--primary)" }}>
            {result}
          </output>
        )}
        <div className="mt-3 flex items-center gap-3">
          <button
            type="submit"
            className="rounded-full px-[18px] py-[11px] text-[13px] font-[650] text-white"
            style={{ background: "var(--primary)", border: "none", cursor: "pointer" }}
          >
            Compare
          </button>
          <Link href="/rent-or-buy" className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
            Full analysis ↗
          </Link>
        </div>
      </form>
      <p className="mt-3 text-[12px]" style={{ color: "var(--muted)" }}>
        30-year loan; adds illustrative 1.2% annual property tax and 1% maintenance. Excludes insurance, HOA, closing costs and investment returns.
      </p>

      {/* Housing market snapshot — dynamic from API */}
      {housing && (
        <div className="mt-5 rounded-[14px] border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <h3 className="text-[14px] font-[650] mb-3" style={{ color: "var(--ink)" }}>
            📊 Housing market {metro && metroLabel !== 'All' ? `in ${metroLabel}` : "snapshot"}
          </h3>

          {/* Row 1: Price + Rate */}
          <div className="grid grid-cols-2 gap-3 text-[12px]">
            <div>
              <span style={{ color: "var(--muted)" }}>Median home price</span>
              <div className="text-[15px] font-[700]" style={{ color: "var(--ink)" }}>
                ${housing.median_home_price.toLocaleString()}
                {housing.yoy_price_change != null && (
                  <span className="ml-1 text-[11px] font-[600]" style={{ color: housing.yoy_price_change >= 0 ? "#16a34a" : "#dc2626" }}>
                    {housing.yoy_price_change >= 0 ? "↑" : "↓"}{Math.abs(housing.yoy_price_change)}% YoY
                  </span>
                )}
              </div>
            </div>
            <div>
              <span style={{ color: "var(--muted)" }}>30-yr mortgage rate</span>
              <div className="text-[15px] font-[700]" style={{ color: "var(--ink)" }}>{housing.avg_mortgage_rate}%</div>
            </div>
          </div>

          {/* Row 2: Rent range */}
          <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
            {housing.avg_rent_1br != null && (
              <div className="rounded-lg p-2 text-center" style={{ background: "var(--tint)" }}>
                <span style={{ color: "var(--muted)" }}>1BR rent</span>
                <div className="text-[13px] font-[700]" style={{ color: "var(--ink)" }}>${housing.avg_rent_1br.toLocaleString()}</div>
              </div>
            )}
            <div className="rounded-lg p-2 text-center" style={{ background: "var(--tint)" }}>
              <span style={{ color: "var(--muted)" }}>2BR rent</span>
              <div className="text-[13px] font-[700]" style={{ color: "var(--ink)" }}>${housing.avg_rent_2br.toLocaleString()}</div>
            </div>
            {housing.avg_rent_3br != null && (
              <div className="rounded-lg p-2 text-center" style={{ background: "var(--tint)" }}>
                <span style={{ color: "var(--muted)" }}>3BR rent</span>
                <div className="text-[13px] font-[700]" style={{ color: "var(--ink)" }}>${housing.avg_rent_3br.toLocaleString()}</div>
              </div>
            )}
          </div>

          {/* Row 3: Market health indicators */}
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="text-[16px]">{housing.price_to_rent_ratio < 16 ? "🟢" : housing.price_to_rent_ratio > 20 ? "🔴" : "🟡"}</span>
              <div>
                <span style={{ color: "var(--muted)" }}>Price-to-rent</span>
                <div className="text-[13px] font-[700]" style={{ color: "var(--ink)" }}>
                  {housing.price_to_rent_ratio}x
                  <span className="ml-1 text-[10px] font-[500]" style={{ color: "var(--muted)" }}>
                    {housing.price_to_rent_ratio < 16 ? "favors buying" : housing.price_to_rent_ratio > 20 ? "favors renting" : "neutral"}
                  </span>
                </div>
              </div>
            </div>
            {housing.median_days_on_market != null && (
              <div className="flex items-center gap-2">
                <span className="text-[16px]">{housing.median_days_on_market < 30 ? "🔥" : housing.median_days_on_market < 60 ? "⚡" : "🐢"}</span>
                <div>
                  <span style={{ color: "var(--muted)" }}>Days on market</span>
                  <div className="text-[13px] font-[700]" style={{ color: "var(--ink)" }}>
                    {housing.median_days_on_market} days
                    <span className="ml-1 text-[10px] font-[500]" style={{ color: "var(--muted)" }}>
                      {housing.median_days_on_market < 30 ? "hot" : housing.median_days_on_market < 60 ? "moderate" : "slow"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Row 4: Affordability */}
          {(housing.affordability_income || housing.median_household_income || housing.inventory_months) && (
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
              {housing.affordability_income != null && (
                <div>
                  <span style={{ color: "var(--muted)" }}>Income needed for median home</span>
                  <div className="text-[13px] font-[700]" style={{ color: "var(--ink)" }}>${housing.affordability_income.toLocaleString()}/yr</div>
                </div>
              )}
              {housing.median_household_income != null && (
                <div>
                  <span style={{ color: "var(--muted)" }}>Median household income</span>
                  <div className="text-[13px] font-[700]" style={{ color: "var(--ink)" }}>${housing.median_household_income.toLocaleString()}/yr</div>
                </div>
              )}
              {housing.inventory_months != null && (
                <div>
                  <span style={{ color: "var(--muted)" }}>Housing inventory</span>
                  <div className="text-[13px] font-[700]" style={{ color: "var(--ink)" }}>
                    {housing.inventory_months} months
                    <span className="ml-1 text-[10px] font-[500]" style={{ color: "var(--muted)" }}>
                      {housing.inventory_months < 3 ? "seller's market" : housing.inventory_months > 6 ? "buyer's market" : "balanced"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Rotating insights */}
          {insights.length > 0 && (
            <div className="mt-3 space-y-2">
              {insights.map((insight, i) => {
                const icons: Record<string, string> = { trend: '📈', tip: '💡', fact: '📊', comparison: '⚖️', news: '📰' };
                return (
                  <div key={i} className="rounded-lg px-3 py-2 text-[12px]" style={{ background: 'var(--tint)', borderLeft: '3px solid var(--primary)' }}>
                    <span className="mr-1">{icons[insight.type] || '💬'}</span>
                    <span style={{ color: 'var(--ink)' }}>{insight.text}</span>
                    {insight.source && (
                      <span className="ml-1 text-[10px]" style={{ color: 'var(--muted)' }}>— {insight.source}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <p className="mt-3 text-[10px]" style={{ color: "var(--muted)" }}>
            {housing.source || "National averages"}{housing.updated_at ? ` · Updated ${new Date(housing.updated_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}` : ""}
          </p>
          <div className="mt-2 flex gap-3">
            <Link href="/life/housing" className="text-[12px] font-[600]" style={{ color: "var(--primary)" }}>
              Housing guide →
            </Link>
            <Link href="/calc/mortgage" className="text-[12px] font-[600]" style={{ color: "var(--primary)" }}>
              Mortgage calc →
            </Link>
            <Link href="/near-me?category=real-estate" className="text-[12px] font-[600]" style={{ color: "var(--primary)" }}>
              Find realtors →
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
