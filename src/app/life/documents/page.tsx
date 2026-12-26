"use client";

import { useState } from "react";
import Link from "next/link";
import Checklist from "@/components/Checklist";

const SCENARIOS = [
  {
    id: "oci",
    label: "OCI Card",
    icon: "🇮🇳",
    desc: "Overseas Citizen of India — lifetime visa for people of Indian origin.",
    checklist: [
      { id: "oci-elig", label: "Confirm eligibility for OCI", context: "Must be a citizen/former citizen of India or spouse/child of eligible person.", sourceUrl: "https://ociservices.gov.in/" },
      { id: "oci-form", label: "Complete online OCI application form", context: "File through the VFS Global or Indian consulate website for your jurisdiction.", sourceUrl: "https://www.vfsvisaonline.com/" },
      { id: "oci-photos", label: "Prepare passport-size photographs (2\" x 2\")", context: "White background, no glasses. Follow consulate photo specifications exactly." },
      { id: "oci-passport", label: "Gather current foreign passport (original + copy)", context: "Must be valid for at least 6 months." },
      { id: "oci-indian", label: "Gather old Indian passport or renunciation certificate", context: "Proof of Indian origin. Surrender certificate if you renounced Indian citizenship." },
      { id: "oci-birth", label: "Birth certificate or proof of Indian origin", context: "May need parents' or grandparents' Indian passport or birth certificate." },
      { id: "oci-fee", label: "Pay application fee", context: "Fees vary by consulate. Typically $275-$300. Check current fees on consulate website." },
      { id: "oci-submit", label: "Submit application to VFS or consulate", context: "Some consulates accept walk-in, others require appointment. Check your jurisdiction." },
      { id: "oci-track", label: "Track application status online", context: "Processing typically takes 4-8 weeks.", sourceUrl: "https://ociservices.gov.in/" },
      { id: "oci-collect", label: "Collect OCI card or receive by mail", context: "Carry your OCI card with Indian visa sticker when traveling to India." },
    ],
  },
  {
    id: "indian-passport",
    label: "Indian Passport",
    icon: "📘",
    desc: "Renewal, re-issue, or new application through Indian consulate.",
    checklist: [
      { id: "ip-type", label: "Determine application type (renewal, re-issue, new)", context: "Renewal for expired passport. Re-issue for name change, damaged, or lost." },
      { id: "ip-online", label: "Fill online application at Passport Seva", context: "Register and fill the form online before visiting.", sourceUrl: "https://www.passportindia.gov.in/" },
      { id: "ip-photos", label: "Prepare passport-size photographs", context: "2\" x 2\", white background. Follow Indian passport photo specifications." },
      { id: "ip-current", label: "Gather current passport (original + copy of all pages)", context: "Even expired passports must be submitted." },
      { id: "ip-address", label: "Proof of current US address", context: "Utility bill, bank statement, or lease agreement." },
      { id: "ip-status", label: "Proof of immigration status in US", context: "Valid US visa stamp, I-94, green card, or naturalization certificate." },
      { id: "ip-fee", label: "Pay fees online or at consulate", context: "Fees vary. Tatkal (urgent) costs more.", sourceUrl: "https://www.passportindia.gov.in/AppOnlineProject/online/feeDetails" },
      { id: "ip-appt", label: "Book appointment at Indian consulate/VFS", context: "Available slots fill quickly. Book early.", sourceUrl: "https://www.vfsvisaonline.com/" },
      { id: "ip-visit", label: "Visit consulate/VFS with all documents", context: "Arrive on time. Bring all originals and copies." },
      { id: "ip-track", label: "Track application and collect new passport", context: "Processing: 4-6 weeks normal, 1-2 weeks Tatkal." },
    ],
  },
  {
    id: "us-passport",
    label: "US Passport",
    icon: "📕",
    desc: "New application or renewal through the US State Department.",
    checklist: [
      { id: "usp-form", label: "Complete Form DS-82 (renewal) or DS-11 (new)", context: "DS-82 for renewal by mail. DS-11 for first-time or expired 5+ years.", sourceUrl: "https://travel.state.gov/content/travel/en/passports.html" },
      { id: "usp-photo", label: "Get a compliant passport photo", context: "2\" x 2\", white background. Many pharmacies offer this service." },
      { id: "usp-current", label: "Gather current/expired US passport", context: "Must submit with renewal application." },
      { id: "usp-id", label: "Proof of US citizenship (if new)", context: "Birth certificate, naturalization certificate, or consular report." },
      { id: "usp-fee", label: "Pay application fee", context: "$130 for adult renewal by mail. Additional $60 for expedited.", sourceUrl: "https://travel.state.gov/content/travel/en/passports/how-apply/fees.html" },
      { id: "usp-submit", label: "Mail application or visit acceptance facility", context: "Renewal by mail: send to address on form. New: visit post office or clerk's office." },
      { id: "usp-track", label: "Track application status online", context: "Processing: 6-8 weeks routine, 2-3 weeks expedited.", sourceUrl: "https://passportstatus.state.gov/" },
    ],
  },
  {
    id: "visa",
    label: "Visa & Immigration",
    icon: "📋",
    desc: "H-1B, H-4 EAD, Green Card, and other USCIS processes.",
    checklist: [
      { id: "v-status", label: "Confirm your current immigration status", context: "Check I-94 record and visa stamp validity.", sourceUrl: "https://i94.cbp.dhs.gov/" },
      { id: "v-uscis", label: "Create USCIS online account", context: "Track case status and receive electronic notifications.", sourceUrl: "https://my.uscis.gov/" },
      { id: "v-form", label: "Identify the correct form for your situation", context: "I-129 (H-1B), I-765 (EAD), I-485 (Green Card), I-131 (Travel Document)." },
      { id: "v-docs", label: "Gather required supporting documents", context: "Varies by form. Check USCIS instructions carefully." },
      { id: "v-fee", label: "Pay filing fees", context: "Fees vary by form. Some are employer-paid.", sourceUrl: "https://www.uscis.gov/forms/filing-fees" },
      { id: "v-file", label: "File application (online or by mail)", context: "Some forms can be filed online. Others must be mailed to specific USCIS offices." },
      { id: "v-bio", label: "Attend biometrics appointment if required", context: "USCIS will send a notice with date, time, and location." },
      { id: "v-track", label: "Track case status and respond to RFEs", context: "Response to Request for Evidence (RFE) is time-sensitive.", sourceUrl: "https://egov.uscis.gov/casestatus/" },
    ],
  },
];

export default function DocumentsPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const scenario = SCENARIOS.find((s) => s.id === selected);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        OCI & passport resources
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Choose your document to get a step-by-step checklist with official source links.
      </p>

      {/* Scenario selector */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelected(s.id)}
            className="flex items-start gap-3 rounded-[16px] border p-5 text-left transition-all"
            style={{
              borderColor: selected === s.id ? "var(--primary)" : "var(--line)",
              background: selected === s.id ? "var(--tint)" : "var(--surface)",
              boxShadow: selected === s.id ? "0 0 0 3px var(--selection)" : undefined,
            }}
          >
            <span className="text-[28px]">{s.icon}</span>
            <div>
              <p className="text-[16px] font-[650]" style={{ color: selected === s.id ? "var(--primary)" : "var(--ink)" }}>
                {s.label}
              </p>
              <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{s.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Checklist for selected scenario */}
      {scenario && (
        <section className="mt-8 rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-[28px]">{scenario.icon}</span>
            <div>
              <h2 className="text-[22px] font-[650]" style={{ letterSpacing: "-0.8px" }}>{scenario.label} Checklist</h2>
              <p className="text-[13px]" style={{ color: "var(--muted)" }}>{scenario.desc}</p>
            </div>
          </div>
          <Checklist storageKey={`jayoti-docs-${scenario.id}`} items={scenario.checklist} />
        </section>
      )}

      {!scenario && (
        <div className="mt-8 rounded-[16px] p-6 text-center" style={{ background: "var(--tint)" }}>
          <p className="text-[15px]" style={{ color: "var(--muted)" }}>
            Select a document type above to see the step-by-step checklist.
          </p>
        </div>
      )}

      {/* Related services */}
      <div className="mt-10 rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h2 className="text-[16px] font-[650] mb-3" style={{ color: "var(--ink)" }}>Find services near you</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/near-me?cat=money-legal" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Immigration attorneys →
          </Link>
          <Link href="/near-me?cat=money-legal" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Notary services →
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          <span className="font-[650]">Disclaimer:</span> This guide is for informational purposes only and does not constitute
          legal advice. Verify all information with official sources before making decisions. Jayoti does not offer legal advice,
          determine eligibility, or process applications. Requirements change — always verify with the official agency before
          applying. Your checklist progress is stored locally in your browser.
        </p>
      </div>
    </div>
  );
}
