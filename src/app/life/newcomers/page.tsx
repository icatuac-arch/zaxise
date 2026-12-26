"use client";

import Link from "next/link";
import Checklist from "@/components/Checklist";

const PHASES = [
  {
    title: "First 7 days",
    storageKey: "jayoti-newcomer-7d",
    items: [
      { id: "phone", label: "Get a US phone number (prepaid or postpaid)", context: "T-Mobile, AT&T, or Mint Mobile are popular choices" },
      { id: "bank", label: "Open a bank account", context: "Chase, Bank of America, or a local credit union. Bring passport and visa.", sourceUrl: "https://www.chase.com/" },
      { id: "ssn", label: "Apply for Social Security Number (SSN)", context: "Visit your local SSA office. Processing takes 2-4 weeks. SSN eligibility depends on your visa status. H-4, F-2, and B-2 holders typically need an Employment Authorization Document (EAD) first.", sourceUrl: "https://www.ssa.gov/ssnumber/" },
      { id: "housing", label: "Set up temporary housing or confirm lease", context: "Check Zillow, Apartments.com, or local Indian community groups" },
      { id: "transport", label: "Get familiar with local transportation", context: "Download Google Maps, Uber/Lyft. Research public transit options." },
      { id: "insurance", label: "Get health insurance or temporary coverage", context: "Check employer coverage or marketplace options.", sourceUrl: "https://www.healthcare.gov/" },
    ],
  },
  {
    title: "First 30 days",
    storageKey: "jayoti-newcomer-30d",
    items: [
      { id: "dmv", label: "Apply for state ID or driving license at DMV", context: "Requirements vary by state. Bring passport, SSN, proof of address.", sourceUrl: "https://www.usa.gov/drivers-license" },
      { id: "utilities", label: "Set up utilities (electricity, internet, gas)", context: "Compare providers. Many require a deposit for new customers." },
      { id: "grocery", label: "Find an Indian grocery store nearby", context: "Search 'Indian grocery near me' or check Jayoti Near Me" },
      { id: "school", label: "School enrollment if applicable", context: "Contact your local school district. Bring immunization records." },
      { id: "nre", label: "Set up remittance / NRE-NRO accounts", context: "Compare Wise, Remitly, Western Union. Open NRE/NRO at SBI or ICICI.", sourceUrl: "https://wise.com/" },
      { id: "uscis", label: "Register for USCIS online account", context: "Track case status and receive electronic notifications.", sourceUrl: "https://my.uscis.gov/" },
    ],
  },
  {
    title: "First 90 days",
    storageKey: "jayoti-newcomer-90d",
    items: [
      { id: "address", label: "File change of address with USPS if moved", sourceUrl: "https://moversguide.usps.com/" },
      { id: "credit", label: "Build credit history (secured card or authorized user)", context: "Discover it Secured or Capital One Platinum are good starters" },
      { id: "doctor", label: "Find a primary care physician", context: "Check your insurance network. Search for Indian-language doctors." },
      { id: "community", label: "Connect with local Indian community groups", context: "Search Facebook groups, local temples, or associations" },
      { id: "emergency", label: "Set up emergency contacts and local support", context: "Share contacts with family in India. Save 911 and local non-emergency." },
      { id: "tax", label: "Understand tax filing requirements", context: "W-2 for employees, 1099 for contractors. File by April 15.", sourceUrl: "https://www.irs.gov/individuals" },
    ],
  },
];

export default function NewcomersPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        New to America
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        A practical checklist for your first 90 days. Check off items as you go — your progress is saved locally.
      </p>

      <div className="mt-8 space-y-8">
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
            <Checklist storageKey={phase.storageKey} items={phase.items} />
          </section>
        ))}
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        This checklist is for general guidance only. Requirements vary by state and immigration status.
        Always verify with official agencies. Your checklist progress is stored locally in your browser only.
      </p>
    </div>
  );
}
