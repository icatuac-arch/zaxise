import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Tax Resources for NRIs | Life in America",
  description: "Understand US and India tax obligations, key IRS forms, FBAR, FATCA, and DTAA benefits for Non-Resident Indians.",
  alternates: { canonical: "/life/taxes" },
};

const KEY_FORMS = [
  {
    form: "W-2",
    title: "Wage & Tax Statement",
    desc: "Reports your annual salary and taxes withheld by your employer. You receive this by January 31 each year.",
    when: "You have employment income in the US.",
    href: "https://www.irs.gov/forms-pubs/about-form-w-2",
  },
  {
    form: "1099",
    title: "Miscellaneous Income",
    desc: "Reports freelance income, interest, dividends, and other non-employment payments. Several variants exist (1099-NEC, 1099-INT, 1099-DIV).",
    when: "You earn freelance income, bank interest, or investment dividends.",
    href: "https://www.irs.gov/forms-pubs/about-form-1099-misc",
  },
  {
    form: "Form 1040",
    title: "US Individual Tax Return",
    desc: "The main annual federal income tax return filed by US residents and citizens. NRIs on certain visas file 1040-NR instead.",
    when: "Every tax year you are a US tax resident.",
    href: "https://www.irs.gov/forms-pubs/about-form-1040",
  },
  {
    form: "ITIN (W-7)",
    title: "Individual Taxpayer ID",
    desc: "A tax processing number for individuals who do not have and are not eligible for a Social Security Number.",
    when: "You need to file a US tax return but don't have an SSN (e.g., H-4 dependents).",
    href: "https://www.irs.gov/forms-pubs/about-form-w-7",
  },
  {
    form: "FBAR / FinCEN 114",
    title: "Foreign Bank Account Report",
    desc: "Report foreign financial accounts if the aggregate value exceeds $10,000 at any time during the calendar year. Filed electronically via BSA E-Filing with FinCEN — not an IRS form and not filed with your tax return. Due April 15 with an automatic extension to October 15 (no request needed).",
    when: "Your combined balance in all foreign accounts exceeds $10,000.",
    href: "https://bsaefiling.fincen.treas.gov/NoRegFBARFiler.html",
    linkLabel: "FinCEN BSA E-Filing ↗",
  },
  {
    form: "Form 8938",
    title: "FATCA Statement",
    desc: "Report specified foreign financial assets if their total value exceeds $50,000 on the last day of the year (or $75,000 at any time). Filed with your tax return.",
    when: "Your foreign financial assets exceed the reporting threshold.",
    href: "https://www.irs.gov/forms-pubs/about-form-8938",
  },
];

const INDIA_OBLIGATIONS = [
  {
    title: "NRO account interest",
    desc: "Interest earned on NRO accounts is taxable in India at 30% (plus cess). Banks deduct TDS automatically.",
  },
  {
    title: "DTAA benefits",
    desc: "The India-US Double Tax Avoidance Agreement prevents double taxation. You can claim foreign tax credits in the US for taxes paid in India (and vice versa).",
  },
  {
    title: "Form 145 / 146 (formerly 15CA / 15CB)",
    desc: "Required for remitting money out of India. From April 1, 2026 (Income-tax Act 2025 / Rules 2026): Form 15CA is now Form No. 145 (remitter information) and Form 15CB is now Form No. 146 (accountant certificate), under Rule 220 (formerly Rule 37BB). Form 145 has four parts (A through D) based on amount and chargeability. Must be filed before remittance and given to the authorised dealer/bank.",
  },
];

export default function TaxesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Tax resources for NRIs
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Key forms, deadlines, and obligations for Indians living in the United States.
      </p>

      {/* Quick overview */}
      <section
        className="mt-8 rounded-[18px] border p-6"
        style={{ borderColor: "var(--line)", background: "var(--tint)" }}
      >
        <h2 className="text-[20px] font-[650]" style={{ letterSpacing: "-0.6px", color: "var(--ink)" }}>
          Quick overview
        </h2>
        <ul className="mt-3 space-y-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>
          <li>
            <strong style={{ color: "var(--ink)" }}>Global income taxation:</strong> The US taxes residents
            on worldwide income, regardless of where it is earned.
          </li>
          <li>
            <strong style={{ color: "var(--ink)" }}>Filing deadline:</strong> April 15 each year for the
            previous calendar year.
          </li>
          <li>
            <strong style={{ color: "var(--ink)" }}>FBAR deadline:</strong> April 15, with an automatic
            extension to October 15 (no filing needed to get this extension).
          </li>
          <li>
            <strong style={{ color: "var(--ink)" }}>Tax return extension:</strong> You can request an automatic
            extension to October 15 using Form 4868. This extends the filing deadline, not the payment deadline.
          </li>
        </ul>
      </section>

      {/* Key IRS forms */}
      <section className="mt-10">
        <h2 className="text-[22px] font-[650]" style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}>
          Key forms you should know
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {KEY_FORMS.map((f) => (
            <div
              key={f.form}
              className="rounded-[14px] border p-5"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <div className="flex items-baseline gap-2">
                <span className="text-[13px] font-[700] px-2 py-0.5 rounded-[6px]" style={{ background: "var(--tint)", color: "var(--primary)" }}>
                  {f.form}
                </span>
                <h3 className="text-[15px] font-[650]" style={{ color: "var(--ink)" }}>{f.title}</h3>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>{f.desc}</p>
              <p className="mt-2 text-[13px]" style={{ color: "var(--ink)" }}>
                <strong>When needed:</strong> {f.when}
              </p>
              <a
                href={f.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-[13px] font-[600]"
                style={{ color: "var(--primary)" }}
              >
                {"linkLabel" in f && f.linkLabel ? f.linkLabel : "Official IRS page ↗"}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* India tax obligations */}
      <section className="mt-10">
        <h2 className="text-[22px] font-[650]" style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}>
          India tax obligations
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>
          Even as an NRI, you may have tax obligations in India on income earned or accrued there.
        </p>
        <div className="mt-5 space-y-4">
          {INDIA_OBLIGATIONS.map((o) => (
            <div
              key={o.title}
              className="rounded-[14px] border p-5"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <h3 className="text-[16px] font-[650]" style={{ color: "var(--ink)" }}>{o.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>{o.desc}</p>
            </div>
          ))}
        </div>
        <a
          href="https://www.incometax.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block text-[13px] font-[600]"
          style={{ color: "var(--primary)" }}
        >
          India Income Tax Department ↗
        </a>
      </section>

      {/* State taxes */}
      <section
        className="mt-10 rounded-[18px] border p-6"
        style={{ borderColor: "var(--line)", background: "var(--surface)" }}
      >
        <h2 className="text-[20px] font-[650]" style={{ letterSpacing: "-0.6px", color: "var(--ink)" }}>
          State income taxes
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>
          State income tax varies significantly. Some states (Texas, Florida, Washington, Nevada, and others)
          have no state income tax. Others (California, New York, New Jersey) have rates above 10%.
          Check your state's Department of Revenue website for filing requirements and deadlines.
        </p>
      </section>

      {/* Disclaimer */}
      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Reviewed Dec 26, 2026. Jayoti does not provide tax, legal, or financial advice. This page is for informational
        reference only. Tax laws change frequently. Always consult a qualified CPA or Chartered
        Accountant for your specific situation.
      </p>
    </div>
  );
}
