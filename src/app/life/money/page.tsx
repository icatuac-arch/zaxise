import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Money Across Borders | Life in America",
  description: "Understand remittance, banking, NRE/NRO accounts and housing decisions without sharing account details.",
  alternates: { canonical: "/life/money" },
};

const TOPICS = [
  {
    title: "Send money to India",
    desc: "Compare remittance services by fees, exchange rate, speed and delivery method. We don't transfer money — we help you understand the options.",
    links: [
      { label: "Delivered amount calculator", href: "/calc/tip" },
      { label: "Delivered amount calculator", href: "/life/remittance" },
      { label: "Wise — compare rates (third-party)", href: "https://wise.com/", external: true },
    ],
  },
  {
    title: "NRE & NRO accounts",
    desc: "Understand the difference between NRE (repatriable) and NRO (non-repatriable) accounts, tax implications, and which banks offer them.",
    links: [
      { label: "NRE vs NRO guide", href: "/life/nre-nro" },
      { label: "RBI guidelines", href: "https://rbi.org.in/", external: true },
    ],
  },
  {
    title: "Cross-border tax resources",
    desc: "Links to IRS, India Income Tax Department, and DTAA (Double Tax Avoidance Agreement) resources. We don't provide tax advice.",
    links: [
      { label: "IRS.gov", href: "https://www.irs.gov/", external: true },
      { label: "India IT Department", href: "https://www.incometax.gov.in/", external: true },
    ],
  },
  {
    title: "Rent or buy a home",
    desc: "Use our calculator to compare monthly rent with estimated ownership costs. Full analysis with assumptions and disclaimers.",
    links: [
      { label: "Rent vs. Buy calculator", href: "/rent-or-buy" },
      { label: "Home loan calculator", href: "/calc/home-loan" },
    ],
  },
];

export default function MoneyPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Money across borders.
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Understand remittance, banking and housing decisions without sharing account details.
      </p>

      <div className="mt-8 space-y-5">
        {TOPICS.map((t) => (
          <section
            key={t.title}
            className="rounded-[18px] border p-6"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <h2 className="text-[20px] font-[650]" style={{ letterSpacing: "-0.6px" }}>{t.title}</h2>
            <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>{t.desc}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {t.links.map((l) =>
                l.external ? (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] font-[600]"
                    style={{ color: "var(--primary)" }}
                  >
                    {l.label} ↗
                  </a>
                ) : (
                  <Link key={l.label} href={l.href} className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
                    {l.label} →
                  </Link>
                )
              )}
            </div>
          </section>
        ))}
      </div>

      {/* Related services */}
      <div className="mt-10 rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h2 className="text-[16px] font-[650] mb-3" style={{ color: "var(--ink)" }}>Find services near you</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/near-me?cat=money-legal" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Tax & CPA professionals →
          </Link>
          <Link href="/near-me?cat=money-legal" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Immigration attorneys →
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          <span className="font-[650]">Disclaimer:</span> This guide is for informational purposes only and does not constitute
          financial advice. Verify all information with official sources before making decisions. Jayoti does not provide
          financial advice, process transactions, or guarantee exchange rates.
        </p>
      </div>
    </div>
  );
}
