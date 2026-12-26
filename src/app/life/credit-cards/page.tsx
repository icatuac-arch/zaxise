import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Best Credit Cards for New Arrivals | Life in America",
  description: "Credit cards for Indians new to America — secured cards, no-SSN options, building credit from zero.",
  alternates: { canonical: "/life/credit-cards" },
};

const CARDS = [
  {
    name: "Discover it Secured",
    type: "Secured",
    annual: "$0",
    deposit: "$200-$2,500",
    highlight: "2% cash back at gas stations and restaurants (up to $1,000/quarter), 1% everywhere else. Discover matches all cash back in the first year.",
    best: "Best first card for newcomers",
    url: "https://www.discover.com/",
  },
  {
    name: "Capital One Platinum Secured",
    type: "Secured",
    annual: "$0",
    deposit: "$49-$200",
    highlight: "Lower deposit requirement. Automatic credit line increase review after 6 months of on-time payments.",
    best: "Lowest deposit to start",
    url: "https://www.capitalone.com/",
  },
  {
    name: "Deserve EDU",
    type: "Student",
    annual: "$0",
    deposit: "None",
    highlight: "No SSN required (uses ITIN). 1% cash back. Specifically designed for international students.",
    best: "Best for F-1 students without SSN",
    url: "https://www.deserve.com/",
  },
  {
    name: "Apple Card",
    type: "No annual fee",
    annual: "$0",
    deposit: "None",
    highlight: "No fees whatsoever. Daily cash back (2% with Apple Pay, 3% at Apple). Clean app experience.",
    best: "Good second card after 6-12 months",
  },
  {
    name: "Chase Freedom Unlimited",
    type: "Cash back",
    annual: "$0",
    deposit: "None",
    highlight: "1.5% cash back on everything. 3% on dining and drugstores. Great for daily spending once you have credit history.",
    best: "Best everyday card after building credit (12+ months)",
    url: "https://www.chase.com/",
  },
];

const TIMELINE = [
  { month: "Month 1", action: "Apply for a secured card (Discover or Capital One)", score: "No score yet" },
  { month: "Month 3", action: "Credit score appears (usually 650-700)", score: "~670" },
  { month: "Month 6", action: "Request credit line increase. Consider a second card.", score: "~700" },
  { month: "Month 12", action: "Apply for a no-annual-fee rewards card. Close secured card or keep it.", score: "~720" },
  { month: "Month 18", action: "Strong credit history. Eligible for most premium cards.", score: "~740+" },
];

export default function CreditCardsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/life/banking" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Banking & credit
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Credit cards for new arrivals
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Start building US credit from day one. Here are the best options for newcomers from India.
      </p>

      <div className="mt-8 space-y-4">
        {CARDS.map((c) => (
          <div key={c.name} className="rounded-[18px] border p-5"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h2 className="text-[18px] font-[650]">{c.name}</h2>
                <div className="flex gap-2 mt-1">
                  <span className="rounded-full px-2 py-0.5 text-[11px] font-[600]"
                    style={{ background: "var(--tint)", color: "var(--primary)" }}>{c.type}</span>
                  <span className="text-[12px]" style={{ color: "var(--muted)" }}>Annual fee: {c.annual}</span>
                  {c.deposit && c.deposit !== "None" && (
                    <span className="text-[12px]" style={{ color: "var(--muted)" }}>Deposit: {c.deposit}</span>
                  )}
                </div>
              </div>
              {c.url && (
                <a href={c.url} target="_blank" rel="noopener noreferrer"
                  className="shrink-0 text-[12px] font-[600]" style={{ color: "var(--primary)" }}>Apply ↗</a>
              )}
            </div>
            <p className="text-[14px] mt-2">{c.highlight}</p>
            <p className="text-[12px] mt-2 font-[600]" style={{ color: "var(--primary)" }}>{c.best}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>
        Credit building timeline
      </h2>
      <div className="space-y-3">
        {TIMELINE.map((t) => (
          <div key={t.month} className="flex gap-4 rounded-[14px] border p-4"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="shrink-0 w-[80px]">
              <span className="text-[13px] font-[700]" style={{ color: "var(--primary)" }}>{t.month}</span>
              <span className="block text-[11px]" style={{ color: "var(--muted)" }}>{t.score}</span>
            </div>
            <p className="text-[14px]">{t.action}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          <span className="font-[650]">Disclaimer:</span> This guide is for informational purposes only and does not constitute
          financial advice. Card features and eligibility change. Verify all information with official sources before making
          decisions. Jayoti does not receive referral fees and does not endorse specific financial products.
        </p>
      </div>
    </div>
  );
}
