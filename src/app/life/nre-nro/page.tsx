import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "NRE vs NRO Accounts — A Complete Guide",
  description: "Understand the difference between NRE and NRO accounts, tax implications, repatriation rules, and which Indian banks offer them for NRIs.",
  alternates: { canonical: "/life/nre-nro" },
};

const COMPARISON = [
  { feature: "Full form", nre: "Non-Resident External", nro: "Non-Resident Ordinary" },
  { feature: "Currency", nre: "Foreign currency → INR", nro: "INR (Indian Rupees)" },
  { feature: "Source of funds", nre: "Foreign earnings only", nro: "Indian income (rent, dividends, pension)" },
  { feature: "Repatriability", nre: "Fully repatriable (principal + interest)", nro: "Limited (up to $1M/year with CA certificate)" },
  { feature: "Tax on interest (India)", nre: "Tax-free", nro: "Taxable as per slab (30%+ for most NRIs)" },
  { feature: "Tax on interest (US)", nre: "Taxable in US (global income)", nro: "Taxable in US (global income)" },
  { feature: "Joint holder", nre: "Only with another NRI", nro: "With resident Indian or NRI" },
  { feature: "Account types", nre: "Savings, FD, Recurring", nro: "Savings, FD, Current" },
  { feature: "Best for", nre: "Parking foreign earnings, sending money home", nro: "Managing Indian income, paying Indian bills" },
];

const BANKS = [
  { name: "State Bank of India (SBI)", url: "https://www.onlinesbi.sbi/", note: "Largest Indian bank, wide US presence" },
  { name: "ICICI Bank", url: "https://www.icicibank.com/nri-banking", note: "NRI services with US branches" },
  { name: "HDFC Bank", url: "https://www.hdfcbank.com/nri", note: "Popular for FDs and digital banking" },
  { name: "Axis Bank", url: "https://www.axisbank.com/nri", note: "Competitive FD rates for NRIs" },
  { name: "Kotak Mahindra", url: "https://www.kotak.com/en/nri.html", note: "Full-service NRI banking" },
];

export default function NreNroPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/life/money" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Money across borders
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        NRE vs NRO accounts
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Understanding which account to use for your India banking needs as an NRI.
      </p>

      {/* Quick answer */}
      <div className="mt-8 rounded-[18px] p-6" style={{ background: "var(--tint)" }}>
        <h2 className="text-[18px] font-[650] mb-2">Quick answer</h2>
        <ul className="space-y-2 text-[14px]" style={{ color: "var(--muted)" }}>
          <li><strong style={{ color: "var(--ink)" }}>NRE</strong> — for money you earn abroad and want to park in India. Tax-free interest. Fully repatriable.</li>
          <li><strong style={{ color: "var(--ink)" }}>NRO</strong> — for income you earn in India (rent, dividends, pension). Taxable. Limited repatriation.</li>
          <li><strong style={{ color: "var(--ink)" }}>Most NRIs need both.</strong> NRE for savings, NRO for Indian income.</li>
        </ul>
      </div>

      {/* Comparison table */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Side-by-side comparison</h2>
      <div className="overflow-x-auto rounded-[14px] border" style={{ borderColor: "var(--line)" }}>
        <table className="w-full text-[14px]">
          <thead>
            <tr style={{ background: "var(--tint)" }}>
              <th className="px-4 py-3 text-left font-[650]" style={{ color: "var(--ink)" }}>Feature</th>
              <th className="px-4 py-3 text-left font-[650]" style={{ color: "var(--primary)" }}>NRE Account</th>
              <th className="px-4 py-3 text-left font-[650]" style={{ color: "var(--primary)" }}>NRO Account</th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map((row, i) => (
              <tr key={row.feature} style={{ borderTop: "1px solid var(--line)", background: i % 2 ? "var(--surface)" : undefined }}>
                <td className="px-4 py-3 font-[600]">{row.feature}</td>
                <td className="px-4 py-3">{row.nre}</td>
                <td className="px-4 py-3">{row.nro}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Important notes */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Important for US-based NRIs</h2>
      <div className="space-y-3">
        {[
          { title: "FBAR reporting (FinCEN 114)", text: "If your aggregate balance across all foreign accounts exceeds $10,000 at any point during the year, you must file FinCEN Report 114 (FBAR) electronically via BSA E-Filing. This is not an IRS form and is not filed with your tax return. Due April 15 with automatic extension to October 15 — no request needed.", url: "https://bsaefiling.fincen.treas.gov/NoRegFBARFiler.html", label: "FinCEN BSA E-Filing ↗" },
          { title: "FATCA reporting (Form 8938)", text: "US taxpayers with foreign financial assets above $50,000 on the last day of the year (or $75,000 at any time) for single filers, or $100,000/$150,000 for married filing jointly, must report on Form 8938. Filed with your tax return.", url: "https://www.irs.gov/businesses/corporations/fatca-information-for-individuals", label: "Official IRS page ↗" },
          { title: "US tax on NRE interest", text: "While NRE interest is tax-free in India, it IS taxable in the US as global income. Report on your US tax return." },
          { title: "DTAA benefits", text: "India-US Double Tax Avoidance Agreement may help avoid double taxation on NRO interest. Consult a CA/CPA familiar with both jurisdictions." },
        ].map((n) => (
          <div key={n.title} className="rounded-[14px] border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <h3 className="text-[15px] font-[650]">{n.title}</h3>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{n.text}</p>
            {n.url && (
              <a href={n.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[12px] font-[600]" style={{ color: "var(--primary)" }}>
                {"label" in n && n.label ? n.label : "Official source ↗"}
              </a>
            )}
          </div>
        ))}
      </div>

      {/* Banks */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Banks offering NRI accounts</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {BANKS.map((b) => (
          <a key={b.name} href={b.url} target="_blank" rel="noopener noreferrer"
            className="flex items-start gap-3 rounded-[14px] border p-4 transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div>
              <h3 className="text-[14px] font-[650]">{b.name}</h3>
              <p className="text-[12px] mt-0.5" style={{ color: "var(--muted)" }}>{b.note}</p>
            </div>
            <span className="shrink-0 text-[12px] font-[600]" style={{ color: "var(--primary)" }}>↗</span>
          </a>
        ))}
      </div>

      <div className="mt-8 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          <span className="font-[650]">Reviewed Dec 26, 2026. Disclaimer:</span> This guide is for informational purposes only and does not constitute
          financial or tax advice. Tax rules, repatriation limits, and account features change. Verify all information with
          official sources before making decisions. Consult a qualified tax professional familiar with both US and Indian tax
          law for your specific situation. Jayoti does not provide financial or tax advice.
        </p>
      </div>
    </div>
  );
}
