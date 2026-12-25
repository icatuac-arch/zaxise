"use client";

import { useState } from "react";
import Link from "next/link";

const PROVIDERS = [
  { name: "Provider A (Bank Wire)", fee: 25, margin: 1.5 },
  { name: "Provider B (Online)", fee: 5, margin: 0.8 },
  { name: "Provider C (App)", fee: 0, margin: 1.2 },
  { name: "Provider D (Express)", fee: 10, margin: 0.5 },
];

const REFERENCE_RATE = 83.5; // indicative mid-market rate

export default function RemittancePage() {
  const [amount, setAmount] = useState(1000);
  const [calculated, setCalculated] = useState(false);

  const results = PROVIDERS.map((p) => {
    const effectiveRate = REFERENCE_RATE * (1 - p.margin / 100);
    const delivered = (amount - p.fee) * effectiveRate;
    const totalCost = p.fee + amount * (p.margin / 100) * REFERENCE_RATE / 100;
    return { ...p, effectiveRate, delivered: Math.max(0, delivered), totalCost };
  }).sort((a, b) => b.delivered - a.delivered);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life/money" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Money across borders
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Delivered amount calculator
      </h1>
      <p className="mt-2 text-[16px]" style={{ color: "var(--muted)" }}>
        See how much arrives in India after fees and exchange rate margins. For education only — not a quote.
      </p>

      <div className="mt-8 rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <label className="block text-[14px] font-[600] mb-2">Amount to send (USD)</label>
        <div className="flex gap-3">
          <input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => { setAmount(+e.target.value); setCalculated(false); }}
            className="w-full max-w-[200px] rounded-lg border px-4 py-3 text-[18px] font-[700] outline-none"
            style={{ borderColor: "var(--line)" }}
          />
          <button
            onClick={() => setCalculated(true)}
            className="rounded-full px-6 py-3 text-[14px] font-[650] text-white"
            style={{ background: "var(--primary)" }}
          >
            Calculate
          </button>
        </div>
        <p className="mt-2 text-[12px]" style={{ color: "var(--muted)" }}>
          Reference mid-market rate: 1 USD = ₹{REFERENCE_RATE} (indicative, not live)
        </p>
      </div>

      {calculated && amount > 0 && (
        <div className="mt-6 space-y-3">
          <h2 className="text-[20px] font-[650] mb-1" style={{ letterSpacing: "-0.6px" }}>
            Comparison for ${amount.toLocaleString()} USD → INR
          </h2>
          <p className="text-[13px] mb-4" style={{ color: "var(--muted)" }}>
            Sorted by highest delivered amount. Provider names are illustrative.
          </p>

          {results.map((r, i) => (
            <div
              key={r.name}
              className="flex items-center justify-between gap-4 rounded-[14px] border p-4"
              style={{
                borderColor: i === 0 ? "var(--primary)" : "var(--line)",
                background: i === 0 ? "var(--tint)" : "var(--surface)",
              }}
            >
              <div>
                <h3 className="text-[15px] font-[650]">
                  {r.name}
                  {i === 0 && <span className="ml-2 rounded-full px-2 py-0.5 text-[10px] font-[700] text-white" style={{ background: "var(--primary)" }}>Best</span>}
                </h3>
                <p className="text-[12px] mt-0.5" style={{ color: "var(--muted)" }}>
                  Fee: ${r.fee} · Margin: {r.margin}% · Rate: ₹{r.effectiveRate.toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[20px] font-[700]" style={{ color: "var(--primary)" }}>
                  ₹{Math.round(r.delivered).toLocaleString()}
                </span>
                <span className="block text-[11px]" style={{ color: "var(--muted)" }}>delivered</span>
              </div>
            </div>
          ))}

          <div className="mt-4 rounded-[14px] p-4" style={{ background: "var(--tint)" }}>
            <h3 className="text-[14px] font-[650] mb-1">Understanding the difference</h3>
            <p className="text-[13px]" style={{ color: "var(--muted)" }}>
              The gap between best and worst: <strong style={{ color: "var(--primary)" }}>
              ₹{Math.round(results[0].delivered - results[results.length - 1].delivered).toLocaleString()}
              </strong> on a ${amount.toLocaleString()} transfer. That&apos;s the cost of not comparing.
            </p>
          </div>
        </div>
      )}

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        This calculator uses illustrative provider profiles and a reference exchange rate for educational comparison.
        Actual rates, fees, speed and limits vary by provider, amount, payment method and time.
        Jayoti does not process transfers, endorse providers, or guarantee any rate. Always check the provider directly.
      </p>
    </div>
  );
}
