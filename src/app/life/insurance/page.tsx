import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Insurance Guide for Indians in America",
  description: "Understanding health, auto, renters, and life insurance in America — types, costs, and what you actually need.",
  alternates: { canonical: "/life/insurance" },
};

const TYPES = [
  {
    name: "Health Insurance",
    icon: "🏥",
    priority: "Essential — required by most employers",
    desc: "Covers doctor visits, hospital stays, prescriptions, and preventive care. Without it, a single ER visit can cost $5,000-$50,000+.",
    cost: "$200-$600/month (employer often pays 50-80%)",
    tips: ["Employer-provided is usually cheapest", "Open enrollment is Nov-Dec each year", "HSA-eligible plans let you save pre-tax money", "Marketplace plans at healthcare.gov if no employer coverage"],
    official: "https://www.healthcare.gov/",
  },
  {
    name: "Auto Insurance",
    icon: "🚗",
    priority: "Required if you own/drive a car",
    desc: "Mandatory in almost all states. Covers liability (damage you cause to others) and optionally your own vehicle.",
    cost: "$100-$300/month (varies hugely by state, age, driving record)",
    tips: ["Get quotes from 3+ companies (Geico, Progressive, State Farm)", "Higher deductible = lower monthly premium", "New arrivals pay more initially — rates drop after 1-2 years", "Bundling auto + renters saves 10-20%"],
  },
  {
    name: "Renters Insurance",
    icon: "🏠",
    priority: "Often required by landlords",
    desc: "Covers your personal belongings (electronics, furniture, clothing) against theft, fire, and water damage. Does NOT cover the building itself.",
    cost: "$15-$30/month",
    tips: ["Very affordable — no reason not to have it", "Covers your stuff if stolen, even from your car", "Includes liability if someone gets injured in your apartment", "Take photos of valuable items for claims"],
  },
  {
    name: "Life Insurance",
    icon: "💎",
    priority: "Important if you have dependents",
    desc: "Pays a lump sum to your family if you pass away. Term life is straightforward and affordable.",
    cost: "$20-$50/month for $500K term policy (young, healthy)",
    tips: ["Term life (not whole life) is recommended for most people", "Get 10-15x your annual income in coverage", "Employer may offer 1-2x salary free — but get your own too", "Important for single-income families with kids"],
  },
  {
    name: "Visitor Health Insurance",
    icon: "✈️",
    priority: "Essential for parents visiting from India",
    desc: "Travel medical insurance for visitors. US healthcare without insurance is prohibitively expensive for visitors.",
    cost: "$50-$150/month per person",
    tips: ["Buy BEFORE they arrive — pre-existing conditions matter", "Compare on VisitorsCoverage, Insubuy, or IMG", "Minimum $100K coverage recommended", "Some plans cover emergency evacuation to India"],
  },
];

export default function InsurancePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Insurance in America
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        What you need, what it costs, and how to get started.
      </p>

      <div className="mt-8 space-y-6">
        {TYPES.map((t) => (
          <section key={t.name} className="rounded-[18px] border p-6"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-[28px]">{t.icon}</span>
              <div>
                <h2 className="text-[20px] font-[650]" style={{ letterSpacing: "-0.6px" }}>{t.name}</h2>
                <span className="text-[12px] font-[600]" style={{ color: "var(--primary)" }}>{t.priority}</span>
              </div>
            </div>
            <p className="text-[14px] mt-2" style={{ color: "var(--muted)" }}>{t.desc}</p>
            <div className="mt-3 rounded-lg px-3 py-2 text-[13px] font-[600]" style={{ background: "var(--tint)", color: "var(--primary)" }}>
              Typical cost: {t.cost}
            </div>
            <ul className="mt-3 space-y-1.5">
              {t.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-[13px]">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--primary)" }} />
                  {tip}
                </li>
              ))}
            </ul>
            {t.official && (
              <a href={t.official} target="_blank" rel="noopener noreferrer"
                className="mt-3 inline-block text-[12px] font-[600]" style={{ color: "var(--primary)" }}>
                Official resource ↗
              </a>
            )}
          </section>
        ))}
      </div>

      {/* Related services */}
      <div className="mt-10 rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h2 className="text-[16px] font-[650] mb-3" style={{ color: "var(--ink)" }}>Find services near you</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/near-me?cat=money-legal" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Financial advisors →
          </Link>
          <Link href="/near-me?cat=health-wellness" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Health & wellness →
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          <span className="font-[650]">Disclaimer:</span> This guide is for informational purposes only and does not constitute
          financial or insurance advice. Costs are approximate and vary by state, age, health, and coverage level. Verify all
          information with official sources before making decisions. Always compare quotes and read policy details before purchasing.
        </p>
      </div>
    </div>
  );
}
