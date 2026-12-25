"use client";

import { useState } from "react";
import Link from "next/link";

export default function RentOrBuyMini() {
  const [rent, setRent] = useState(3000);
  const [price, setPrice] = useState(750000);
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(6);
  const [result, setResult] = useState<string | null>(null);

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
          <label className="text-[13px]">
            Monthly rent ($)
            <input
              type="number"
              min={0}
              value={rent}
              onChange={(e) => setRent(+e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2.5 text-[14px] outline-none"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            />
          </label>
          <label className="text-[13px]">
            Home price ($)
            <input
              type="number"
              min={1}
              value={price}
              onChange={(e) => setPrice(+e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2.5 text-[14px] outline-none"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            />
          </label>
          <label className="text-[13px]">
            Down payment (%)
            <input
              type="number"
              min={0}
              max={100}
              value={down}
              onChange={(e) => setDown(+e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2.5 text-[14px] outline-none"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            />
          </label>
          <label className="text-[13px]">
            Interest rate (%)
            <input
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
    </section>
  );
}
