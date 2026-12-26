import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Banking & Credit Guide | Life in America",
  description: "How to open a US bank account, build credit from scratch, and manage finances as a new arrival from India.",
  alternates: { canonical: "/life/banking" },
};

const BANKS = [
  { name: "Chase", pros: "Largest branch network, good app, sign-up bonuses", cons: "Monthly fees unless you maintain balance", url: "https://www.chase.com/" },
  { name: "Bank of America", pros: "Wide network, Preferred Rewards program", cons: "Fees on basic accounts", url: "https://www.bankofamerica.com/" },
  { name: "Wells Fargo", pros: "Many branches, multiple account types", cons: "Past controversies, fees", url: "https://www.wellsfargo.com/" },
  { name: "Capital One", pros: "No-fee checking and savings, good rates", cons: "Fewer branches (mostly online)", url: "https://www.capitalone.com/" },
  { name: "Credit Unions", pros: "Lower fees, better rates, community-focused", cons: "Fewer branches and ATMs", url: "https://www.mycreditunion.gov/" },
];

const CREDIT_STEPS = [
  { title: "Get a secured credit card", desc: "Deposit $200-$500 as collateral. Discover it Secured and Capital One Platinum are popular choices for newcomers." },
  { title: "Become an authorized user", desc: "Ask a friend or family member with good credit to add you. Their history helps build yours." },
  { title: "Pay on time, every time", desc: "Payment history is 35% of your credit score. Set up autopay for at least the minimum." },
  { title: "Keep utilization low", desc: "Use less than 30% of your credit limit. If your limit is $500, keep balance under $150." },
  { title: "Don't close old accounts", desc: "Length of credit history matters. Keep your first card open even if you get better ones." },
  { title: "Check your score for free", desc: "Credit Karma, your bank app, or annualcreditreport.com. Monitor for errors." },
];

export default function BankingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Banking & credit
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Open a US bank account and build credit from scratch. Essential for new arrivals.
      </p>

      {/* What you need */}
      <div className="mt-8 rounded-[18px] p-6" style={{ background: "var(--tint)" }}>
        <h2 className="text-[18px] font-[650] mb-2">To open a bank account, bring:</h2>
        <ul className="space-y-1.5 text-[14px]">
          {["Passport with valid US visa", "SSN or ITIN (some banks accept passport alone)", "Proof of US address (lease, utility bill)", "Initial deposit (usually $25-$100)", "Phone number for verification"].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--primary)" }} />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Bank comparison */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Popular banks</h2>
      <div className="space-y-3">
        {BANKS.map((b) => (
          <a key={b.name} href={b.url} target="_blank" rel="noopener noreferrer"
            className="block rounded-[14px] border p-4 transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[16px] font-[650]">{b.name}</h3>
              <span className="shrink-0 text-[12px] font-[600]" style={{ color: "var(--primary)" }}>↗</span>
            </div>
            <p className="mt-1 text-[13px]"><span style={{ color: "var(--primary)" }}>+</span> {b.pros}</p>
            <p className="text-[13px]" style={{ color: "var(--muted)" }}>− {b.cons}</p>
          </a>
        ))}
      </div>

      {/* Building credit */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Building credit from zero</h2>
      <p className="text-[14px] mb-4" style={{ color: "var(--muted)" }}>
        Your Indian credit history doesn&apos;t transfer. You start with no US credit score. Here&apos;s how to build it:
      </p>
      <div className="space-y-3">
        {CREDIT_STEPS.map((s, i) => (
          <div key={s.title} className="flex gap-3 rounded-[14px] border p-4"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-[800] text-white"
              style={{ background: "var(--primary)" }}>{i + 1}</span>
            <div>
              <h3 className="text-[14px] font-[650]">{s.title}</h3>
              <p className="mt-0.5 text-[13px]" style={{ color: "var(--muted)" }}>{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Credit score ranges */}
      <div className="mt-6 rounded-[18px] border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h3 className="text-[15px] font-[650] mb-2">Credit score ranges (FICO)</h3>
        <div className="grid grid-cols-5 gap-1 text-center text-[11px] font-[600]">
          {[
            { range: "300-579", label: "Poor", color: "#dc2626" },
            { range: "580-669", label: "Fair", color: "#ea580c" },
            { range: "670-739", label: "Good", color: "#ca8a04" },
            { range: "740-799", label: "Very Good", color: "#16a34a" },
            { range: "800-850", label: "Excellent", color: "#059669" },
          ].map((r) => (
            <div key={r.range}>
              <div className="h-2 rounded-full mb-1" style={{ background: r.color }} />
              <span style={{ color: r.color }}>{r.label}</span>
              <br />
              <span style={{ color: "var(--muted)" }}>{r.range}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[12px]" style={{ color: "var(--muted)" }}>
          Most newcomers reach 700+ within 12-18 months with responsible credit use.
        </p>
      </div>

      {/* Related services */}
      <div className="mt-10 rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h2 className="text-[16px] font-[650] mb-3" style={{ color: "var(--ink)" }}>Find services near you</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/near-me?cat=money-legal" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Tax & CPA professionals →
          </Link>
          <Link href="/life/credit-cards" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Credit cards for newcomers →
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          <span className="font-[650]">Disclaimer:</span> This guide is for informational purposes only and does not constitute
          financial advice. Products, fees, and requirements change. Verify all information with official sources before making
          decisions. Jayoti does not endorse specific banks or financial products.
        </p>
      </div>
    </div>
  );
}
