import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "New to America — First 90 Days | Jayoti",
  description: "First 7, 30, and 90-day checklist for new arrivals — SSN, housing, banking, healthcare and more.",
};

const PHASES = [
  {
    title: "First 7 days",
    items: [
      "Get a US phone number (prepaid or postpaid)",
      "Open a bank account (Chase, BofA, or credit union)",
      "Apply for Social Security Number (SSN) at ssa.gov",
      "Set up temporary housing or confirm lease",
      "Get familiar with local transportation",
      "Register for healthcare / get temporary insurance",
    ],
  },
  {
    title: "First 30 days",
    items: [
      "Apply for state ID or driving license at DMV",
      "Set up utilities (electricity, internet, gas)",
      "Find an Indian grocery store nearby",
      "Explore school enrollment if applicable",
      "Set up remittance / NRE-NRO accounts",
      "Register for USCIS online account",
    ],
  },
  {
    title: "First 90 days",
    items: [
      "File change of address with USPS if moved",
      "Build credit history (secured card or authorized user)",
      "Find a primary care physician",
      "Connect with local Indian community groups",
      "Set up emergency contacts and local support",
      "Explore tax filing requirements (W-2, 1099, ITIN)",
    ],
  },
];

export default function NewcomersPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        New to America
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        A practical checklist for your first 90 days. Take it one step at a time.
      </p>

      <div className="mt-8 space-y-6">
        {PHASES.map((phase, pi) => (
          <section
            key={phase.title}
            className="rounded-[18px] border p-6"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-[800] text-white"
                style={{ background: "var(--primary)" }}
              >
                {pi + 1}
              </span>
              <h2 className="text-[22px] font-[650]" style={{ letterSpacing: "-0.8px" }}>{phase.title}</h2>
            </div>
            <ul className="space-y-3">
              {phase.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[14px]">
                  <span className="mt-1 h-[18px] w-[18px] shrink-0 rounded border" style={{ borderColor: "var(--line)" }} />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        This checklist is for general guidance only. Requirements vary by state and immigration status.
        Always verify with official agencies.
      </p>
    </div>
  );
}
