"use client";

import { useState, useEffect } from "react";

function money(n: number): string {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function calcBuying(price: number, downPct: number, ratePct: number): number {
  const loan = price * (1 - downPct / 100);
  const m = ratePct / 1200;
  const mortgage = m ? loan * m / (1 - Math.pow(1 + m, -360)) : loan / 360;
  const overhead = price * 0.0255 / 12;
  return mortgage + overhead;
}

const TIPS = [
  "💡 A 1% rate drop saves ~$150/mo on a $500K home",
  "📊 PMI adds $100–$300/mo if down payment < 20%",
  "🏦 FHA loans need only 3.5% down",
  "📈 Closing costs average 2–5% of home price",
  "⚖️ Tax deductions can save $200+/mo for buyers",
  "🔑 VA loans: $0 down, no PMI for veterans",
];

function TickerCTA() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIdx(i => (i + 1) % TIPS.length), 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <a
      href="/rent-or-buy"
      className="block rounded-[14px] p-[3px] hover:scale-[1.01] transition-all group"
      style={{ background: "linear-gradient(135deg, var(--primary), var(--focus-ring), var(--primary))" }}
    >
      <div className="rounded-[12px] bg-white p-4">
        <div
          key={idx}
          className="mb-3 rounded-lg px-3 py-2 text-[13px] font-[700]"
          style={{
            color: "var(--primary)",
            background: "linear-gradient(90deg, var(--tint), #FDF0F5)",
            borderLeft: "3px solid var(--primary)",
            animation: "fadeIn 0.4s ease-in",
          }}
        >
          {TIPS[idx]}
        </div>
        <span className="text-[15px] font-[800] transition-colors" style={{ color: "var(--primary)" }}>
          Try our detailed calculator →
        </span>
        <p className="text-[12px] text-[#62647b] mt-1 leading-[1.5]">
          Compare FHA, VA &amp; ARM loans · closing costs · HOA · PMI · tax benefits · full 30-year breakdown
        </p>
      </div>
    </a>
  );
}

export default function HousingCalcPane() {
  const [rent, setRent] = useState("3000");
  const [price, setPrice] = useState("750000");
  const [down, setDown] = useState("20");
  const [rate, setRate] = useState("6.5");

  const rentNum = parseFloat(rent);
  const priceNum = parseFloat(price);
  const downNum = parseFloat(down);
  const rateNum = parseFloat(rate);

  const valid =
    isFinite(rentNum) && rentNum >= 0 &&
    isFinite(priceNum) && priceNum > 0 &&
    isFinite(downNum) && downNum >= 0 && downNum <= 100 &&
    isFinite(rateNum) && rateNum >= 0;

  const buyingCost = valid ? calcBuying(priceNum, downNum, rateNum) : 0;
  const diff = valid ? Math.abs(buyingCost - rentNum) : 0;

  const inputClass = "mt-[5px] block w-full rounded-[8px] bg-white px-[9px] py-[9px] font-[inherit] text-[14px] outline-none";
  const inputStyle = { border: "1px solid var(--line)", color: "var(--ink)" } as React.CSSProperties;

  return (
    <section
      id="housing"
      className="rounded-[20px] p-[21px] grid gap-7 lg:grid-cols-[1fr_1.5fr]"
      style={{
        border: "1px solid var(--line)",
        background: "linear-gradient(120deg, var(--tint), #fff 55%, var(--tint))",
        boxShadow: "0 12px 36px #6A30400A",
      }}
    >
      {/* Left: intro */}
      <div>
        <div className="text-[16px] font-[800] uppercase tracking-[1.4px]" style={{ color: "var(--primary)" }}>
          🏠 RENT vs BUY
        </div>
        <h2
          className="text-[28px] font-[750] leading-[1.2] mt-3 mb-2"
          style={{ letterSpacing: "-0.04em" }}
        >
          What&apos;s cheaper for you?
        </h2>
        <p className="text-[#62647b] leading-[1.6] text-[14px] mb-5">
          Follow the 3 steps on the right to find out instantly.
        </p>

        {/* CTA to detailed calculator */}
        <TickerCTA />
      </div>

      {/* Right: step-by-step calculator */}
      <div>
        {/* Step 1 */}
        <div className="mb-[14px]">
          <div className="flex items-center gap-2 mb-[8px]">
            <span className="flex items-center justify-center w-[22px] h-[22px] rounded-full text-white text-[11px] font-[800]" style={{ background: "var(--primary)" }}>1</span>
            <span className="text-[13px] font-[700]" style={{ color: "var(--ink)" }}>Enter your monthly rent</span>
          </div>
          <input
            type="number"
            min={0}
            value={rent}
            onChange={(e) => setRent(e.target.value)}
            placeholder="e.g. 3000"
            className={inputClass}
            style={inputStyle}
          />
        </div>

        {/* Step 2 */}
        <div className="mb-[14px]">
          <div className="flex items-center gap-2 mb-[8px]">
            <span className="flex items-center justify-center w-[22px] h-[22px] rounded-full text-white text-[11px] font-[800]" style={{ background: "var(--primary)" }}>2</span>
            <span className="text-[13px] font-[700]" style={{ color: "var(--ink)" }}>The home you&apos;re considering</span>
          </div>
          <div className="grid grid-cols-3 gap-[8px]">
            <label className="block text-[11px] text-[#62647b]">
              Home price ($)
              <input type="number" min={1} value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} style={inputStyle} />
            </label>
            <label className="block text-[11px] text-[#62647b]">
              Down (%)
              <input type="number" min={0} max={100} value={down} onChange={(e) => setDown(e.target.value)} className={inputClass} style={inputStyle} />
            </label>
            <label className="block text-[11px] text-[#62647b]">
              Rate (%)
              <input type="number" min={0} step={0.1} value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} style={inputStyle} />
            </label>
          </div>
        </div>

        {/* Step 3: Results */}
        <div>
          <div className="flex items-center gap-2 mb-[8px]">
            <span className="flex items-center justify-center w-[22px] h-[22px] rounded-full text-white text-[11px] font-[800]" style={{ background: "var(--primary)" }}>3</span>
            <span className="text-[13px] font-[700]" style={{ color: "var(--ink)" }}>See your results</span>
          </div>

          <div className="grid grid-cols-2 gap-[10px]">
            <div className="rounded-[12px] bg-white p-3" style={{ border: "1px solid var(--line)" }}>
              <small className="block text-[10px] tracking-[0.04em] text-[#77758a]">MONTHLY RENT</small>
              <strong className="block text-[24px] mt-1" style={{ color: "var(--primary)" }}>{valid ? money(rentNum) : "—"}</strong>
            </div>
            <div className="rounded-[12px] bg-white p-3" style={{ border: "1px solid var(--line)" }}>
              <small className="block text-[10px] tracking-[0.04em] text-[#77758a]">MONTHLY BUY COST</small>
              <strong className="block text-[24px] mt-1" style={{ color: "var(--primary)" }}>{valid ? money(buyingCost) : "—"}</strong>
            </div>
          </div>

          {/* Verdict */}
          <div
            className="mt-[10px] rounded-[10px] px-3 py-2.5"
            style={{
              background: valid && diff >= 1
                ? (buyingCost > rentNum ? "#FEF3F2" : "#F0FDF4")
                : "#F5F3F0",
              border: `1px solid ${valid && diff >= 1 ? (buyingCost > rentNum ? "#FECDD3" : "#BBF7D0") : "var(--line)"}`,
            }}
            aria-live="polite"
          >
            {valid && diff >= 1 ? (
              <>
                <p className="text-[15px] font-[700] text-[#202235]">
                  {buyingCost > rentNum ? "🏷️ Renting saves you more" : "🏡 Buying saves you more"}
                </p>
                <p className="text-[13px] text-[#202235]">
                  You&apos;d save <strong>{money(diff)}/mo</strong> by {buyingCost > rentNum ? "renting" : "buying"}.
                </p>
              </>
            ) : (
              <p className="text-[13px] text-[#62647b]">
                {valid ? "About equal — try adjusting the numbers above." : "Enter values above to see results."}
              </p>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between">
            <small className="text-[10px] text-[#757589]">
              30-year estimate. Excludes HOA, PMI and closing costs.
            </small>
            <a
              href="/rent-or-buy"
              className="text-[11px] font-[700] transition-colors whitespace-nowrap"
              style={{ color: "var(--primary)" }}
            >
              Want the full picture? →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
