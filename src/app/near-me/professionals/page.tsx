import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Indian Professional Services | Near Me | Jayoti",
  description: "Find Indian immigration attorneys, CPAs, insurance agents, realtors, and other professional services.",
};

const SERVICES = [
  {
    type: "Immigration Attorneys",
    icon: "⚖️",
    desc: "For H-1B, Green Card, OCI, and other immigration matters. Many Indian attorneys understand the nuances of Indian immigration scenarios.",
    how: "Search 'Indian immigration lawyer [city]' or check AILA lawyer search.",
    url: "https://www.aila.org/",
    tips: ["Get a free initial consultation (many offer this)", "Ask about their success rate with your visa type", "Verify they are licensed in your state"],
  },
  {
    type: "CPAs / Tax Professionals",
    icon: "📊",
    desc: "For US-India tax filing, FBAR, FATCA, NRE/NRO taxation. Indian CPAs understand cross-border complexities.",
    how: "Search 'Indian CPA [city]' or ask in community groups.",
    tips: ["Confirm they handle NRI/cross-border taxes", "Ask about FBAR and FATCA reporting", "Get quotes from 2-3 before choosing"],
  },
  {
    type: "Insurance Agents",
    icon: "🛡️",
    desc: "Health, auto, life, and visitor insurance. Indian agents can explain options in context you understand.",
    how: "Ask at your local temple, community events, or Indian business directories.",
    tips: ["Compare quotes independently even if using an agent", "Understand what's covered vs excluded", "Ask about visitor insurance for parents"],
  },
  {
    type: "Real Estate Agents",
    icon: "🏠",
    desc: "Buying or renting a home. Indian realtors understand specific needs (Indian grocery proximity, temple access, school districts).",
    how: "Search 'Indian realtor [city]' or ask in community WhatsApp groups.",
    tips: ["Buyer's agent cost is usually paid by the seller", "Ask about neighborhoods with Indian communities", "Get pre-approved for mortgage before house hunting"],
  },
  {
    type: "Financial Advisors",
    icon: "💰",
    desc: "Investment planning, retirement (401k, IRA), and cross-border financial planning.",
    how: "Look for fee-only fiduciary advisors. Check NAPFA directory.",
    url: "https://www.napfa.org/",
    tips: ["Choose fee-only (no commission) advisors", "Ask if they handle NRI-specific situations", "Understand the difference between 401k, IRA, Roth IRA"],
  },
  {
    type: "Doctors & Dentists",
    icon: "🩺",
    desc: "Indian-origin doctors who understand cultural health needs and can communicate in your language.",
    how: "Search ZocDoc or your insurance provider directory. Filter by language.",
    url: "https://www.zocdoc.com/",
    tips: ["Check if they accept your insurance before visiting", "Many Indian doctors on ZocDoc speak Hindi, Gujarati, Telugu etc.", "Ask about telehealth appointments"],
  },
];

export default function ProfessionalsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/near-me" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Near Me
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Professional services
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Find Indian immigration attorneys, CPAs, insurance agents, realtors, doctors, and financial advisors.
      </p>

      <div className="mt-8 space-y-5">
        {SERVICES.map((s) => (
          <section key={s.type} className="rounded-[18px] border p-6"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-[26px]">{s.icon}</span>
              <h2 className="text-[20px] font-[650]" style={{ letterSpacing: "-0.6px" }}>{s.type}</h2>
            </div>
            <p className="text-[14px]" style={{ color: "var(--muted)" }}>{s.desc}</p>
            <div className="mt-3 rounded-lg px-3 py-2 text-[13px]" style={{ background: "var(--tint)" }}>
              <span className="font-[600]" style={{ color: "var(--primary)" }}>How to find:</span> {s.how}
            </div>
            <ul className="mt-3 space-y-1">
              {s.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-[13px]">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--primary)" }} />
                  {tip}
                </li>
              ))}
            </ul>
            {s.url && (
              <a href={s.url} target="_blank" rel="noopener noreferrer"
                className="mt-3 inline-block text-[12px] font-[600]" style={{ color: "var(--primary)" }}>
                Search directory ↗
              </a>
            )}
          </section>
        ))}
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Jayoti does not endorse specific professionals or verify credentials. Always verify licenses
        and get multiple quotes before engaging professional services.
      </p>
    </div>
  );
}
