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
      { label: "Compare services (external)", href: "https://wise.com/", external: true },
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

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Jayoti does not provide financial advice, process transactions, or guarantee exchange rates.
        All information is for educational reference. Consult a qualified professional for your specific situation.
      </p>
    </div>
  );
}
