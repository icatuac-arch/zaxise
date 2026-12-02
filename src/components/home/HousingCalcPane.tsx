"use client";

import { useState, useCallback, useEffect, useRef } from "react";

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
  // Property tax 1.2%, insurance 0.35%, maintenance 1% annually → 2.55% / 12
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
      className="mt-5 block rounded-[14px] p-[3px] hover:scale-[1.01] transition-all group"
      style={{
        background: "linear-gradient(135deg, #801C45, #BA7396, #801C45)",
      }}
    >
      <div className="rounded-[12px] bg-white p-4">
        <div
          key={idx}
          className="mb-3 rounded-lg px-3 py-2 text-[13px] font-[700] text-[#801C45]"
          style={{
            background: "linear-gradient(90deg, #F3E6ED, #FDF0F5)",
            borderLeft: "3px solid #801C45",
            animation: "fadeIn 0.4s ease-in",
          }}
        >
          {TIPS[idx]}
        </div>
        <span className="text-[16px] font-[800] text-[#801C45] group-hover:text-[#631437] transition-colors">
          Go deeper with our full calculator →
        </span>
        <p className="text-[12px] text-[#62647b] mt-1 leading-[1.5]">
          Loan types (FHA, VA, ARM) · closing costs · HOA · PMI · tax benefits · 30-year breakdown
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

  const rentOut = valid ? money(rentNum) : "—";
  const buyOut = valid ? money(calcBuying(priceNum, downNum, rateNum)) : "—";
  const buyingCost = valid ? calcBuying(priceNum, downNum, rateNum) : 0;
  const diff = valid ? Math.abs(buyingCost - rentNum) : 0;

  let summary = "";
  if (valid) {
    if (diff < 1) {
      summary = "Estimated monthly cash flow: about equal.";
    } else if (buyingCost > rentNum) {
      summary = `Estimated monthly cash flow: renting costs ${money(diff)} less per month.`;
    } else {
      summary = `Estimated monthly cash flow: buying costs ${money(diff)} less per month.`;
    }
  } else {
    summary = "Enter valid housing values.";
  }

  return (
    <section
      id="housing"
      className="rounded-[20px] border border-[#E9DFE4] p-[21px] grid gap-7 lg:grid-cols-[1fr_1.5fr]"
      style={{
        background: "linear-gradient(120deg, #FAF0F4, #fff 55%, #EAF4EB)",
        boxShadow: "0 12px 36px #6A30400A",
      }}
    >
      {/* Left: intro */}
      <div className="houseintro">
        <div className="text-[16px] font-[800] uppercase tracking-[1.4px] text-[#801C45]">
          🏠 RENT vs BUY
        </div>
        <h2
          className="text-[30px] font-[750] leading-[1.2] mt-3 mb-2"
          style={{ letterSpacing: "-0.04em" }}
        >
          What&apos;s cheaper for you?
        </h2>
        <p className="text-[#62647b] leading-[1.6] text-[14px]">
          Enter your rent and home price — we&apos;ll do the math.
        </p>

        {/* Animated insight ticker + CTA */}
        <TickerCTA />
      </div>

      {/* Right: calculator */}
      <div>
        {/* Quick calc header */}
        <div className="flex items-center justify-between mb-[10px]">
          <span className="text-[12px] font-[700] text-[#801C45]">⚡ Quick calculation</span>
          <span className="text-[10px] text-[#9B8B7A]">Results update instantly</span>
        </div>
        {/* Input fields */}
        <div className="grid grid-cols-2 gap-[10px]">
          <label className="block text-[12px] text-[#62647b]">
            Monthly rent ($)
            <input
              type="number"
              min={0}
              value={rent}
              onChange={(e) => setRent(e.target.value)}
              className="mt-[5px] block w-full rounded-[8px] border border-[#E9DFE4] bg-white px-[9px] py-[9px] font-[inherit] text-[#29232B] text-[14px] outline-none focus:border-[#BA7396]"
            />
          </label>
          <label className="block text-[12px] text-[#62647b]">
            Home price ($)
            <input
              type="number"
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-[5px] block w-full rounded-[8px] border border-[#E9DFE4] bg-white px-[9px] py-[9px] font-[inherit] text-[#29232B] text-[14px] outline-none focus:border-[#BA7396]"
            />
          </label>
          <label className="block text-[12px] text-[#62647b]">
            Down payment (%)
            <input
              type="number"
              min={0}
              max={100}
              value={down}
              onChange={(e) => setDown(e.target.value)}
              className="mt-[5px] block w-full rounded-[8px] border border-[#E9DFE4] bg-white px-[9px] py-[9px] font-[inherit] text-[#29232B] text-[14px] outline-none focus:border-[#BA7396]"
            />
          </label>
          <label className="block text-[12px] text-[#62647b]">
            Interest rate (%)
            <input
              type="number"
              min={0}
              step={0.1}
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="mt-[5px] block w-full rounded-[8px] border border-[#E9DFE4] bg-white px-[9px] py-[9px] font-[inherit] text-[#29232B] text-[14px] outline-none focus:border-[#BA7396]"
            />
          </label>
        </div>

        {/* Result boxes */}
        <div className="grid grid-cols-2 gap-[10px] mt-[14px]">
          <div className="rounded-[12px] border border-[#E9DFE4] bg-white p-3">
            <small className="block text-[10px] tracking-[0.04em] text-[#77758a]">MONTHLY RENT</small>
            <strong className="block text-[25px] text-[#801C45] mt-1">{rentOut}</strong>
          </div>
          <div className="rounded-[12px] border border-[#E9DFE4] bg-white p-3">
            <small className="block text-[10px] tracking-[0.04em] text-[#77758a]">MONTHLY BUYING COST</small>
            <strong className="block text-[25px] text-[#801C45] mt-1">{buyOut}</strong>
          </div>
        </div>

        <div
          className="mt-[14px] mb-[10px] rounded-[10px] px-3 py-2.5"
          style={{
            background: valid && diff >= 1
              ? (buyingCost > rentNum ? "#FEF3F2" : "#F0FDF4")
              : "#F5F3F0",
            border: `1px solid ${valid && diff >= 1 ? (buyingCost > rentNum ? "#FECDD3" : "#BBF7D0") : "#E9DFE4"}`,
          }}
          aria-live="polite"
        >
          <p className="text-[14px] font-[650] text-[#202235]">
            {valid && diff >= 1 ? (buyingCost > rentNum ? "🏷️ Renting wins" : "🏡 Buying wins") : ""}
          </p>
          <p className="text-[13px] text-[#202235]">
            {summary}
          </p>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <small className="text-[10px] text-[#757589]">
            30-year estimate. Excludes HOA, PMI and closing costs.
          </small>
          <a
            href="/rent-or-buy"
            className="text-[11px] font-[700] text-[#801C45] hover:text-[#631437] transition-colors whitespace-nowrap"
          >
            Detailed analysis →
          </a>
        </div>
      </div>
    </section>
  );
}
