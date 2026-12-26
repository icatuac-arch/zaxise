"use client";

import { useState } from "react";
import Link from "next/link";

const PATHS = [
  {
    id: "h1b",
    label: "H-1B Visa",
    desc: "Specialty occupation work visa",
    steps: [
      { label: "Employer files Labor Condition Application (LCA)", time: "1-2 weeks", source: "https://flag.dol.gov/" },
      { label: "Employer files H-1B petition (I-129)", time: "LCA approval required first", source: "https://www.uscis.gov/i-129" },
      { label: "If subject to cap: entered in lottery (April)", time: "Annual registration March", source: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations" },
      { label: "USCIS reviews petition", time: "Regular: 3-6 months / Premium: 15 business days" },
      { label: "If abroad: schedule visa interview at US consulate", time: "Wait times vary by consulate" },
      { label: "Enter US on H-1B (October 1 earliest for cap cases)", time: "Valid up to 3 years, renewable to 6" },
    ],
  },
  {
    id: "gc-eb",
    label: "Green Card (EB)",
    desc: "Employment-based permanent residence",
    steps: [
      { label: "Employer files PERM labor certification", time: "6-18 months", source: "https://flag.dol.gov/" },
      { label: "Employer files I-140 immigrant petition", time: "Regular: 6-12 months / Premium: 45 days", source: "https://www.uscis.gov/i-140" },
      { label: "Wait for priority date to become current", time: "Varies: EB-1 may be current, EB-2/3 India can be 10+ years", source: "https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html" },
      { label: "File I-485 (Adjustment of Status) or consular processing", time: "6-18 months after filing", source: "https://www.uscis.gov/i-485" },
      { label: "Biometrics appointment", time: "2-4 weeks after filing" },
      { label: "Interview (if required)", time: "May be waived" },
      { label: "Green card approved and card received", time: "2-4 weeks after approval" },
    ],
  },
  {
    id: "h4-ead",
    label: "H-4 EAD",
    desc: "Work authorization for H-1B spouse",
    steps: [
      { label: "Confirm eligibility: H-4 spouse of H-1B with approved I-140 or 6th year extension", time: "Check status", source: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/employment-authorization-for-certain-h-4-dependent-spouses" },
      { label: "File I-765 (Application for Employment Authorization)", time: "Submit with supporting documents", source: "https://www.uscis.gov/i-765" },
      { label: "Biometrics appointment", time: "2-4 weeks after receipt" },
      { label: "USCIS processing", time: "3-7 months (highly variable)" },
      { label: "EAD card received — can begin working", time: "Valid up to 2 years, renewable" },
    ],
  },
  {
    id: "oci",
    label: "OCI Card",
    desc: "Lifetime visa for people of Indian origin",
    steps: [
      { label: "Confirm eligibility (former Indian citizen, spouse, or descendant)", time: "Review requirements", source: "https://ociservices.gov.in/" },
      { label: "Complete online OCI application", time: "1-2 hours" },
      { label: "Gather documents (passport, photos, proof of origin)", time: "1-2 weeks to collect" },
      { label: "Submit to VFS or Indian consulate", time: "Walk-in or appointment" },
      { label: "Processing by Ministry of External Affairs", time: "4-8 weeks" },
      { label: "Collect OCI card", time: "Carry with passport when traveling to India" },
    ],
  },
];

export default function ImmigrationPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const path = PATHS.find((p) => p.id === selected);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Immigration timelines
      </h1>
      <p className="mt-2 text-[16px]" style={{ color: "var(--muted)" }}>
        Understand the steps and estimated timelines for common immigration processes.
      </p>

      {/* Path selector */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {PATHS.map((p) => (
          <button key={p.id} onClick={() => setSelected(p.id)}
            className="rounded-[16px] border p-5 text-left transition-all"
            style={{
              borderColor: selected === p.id ? "var(--primary)" : "var(--line)",
              background: selected === p.id ? "var(--tint)" : "var(--surface)",
            }}>
            <span className="block text-[16px] font-[650]" style={{ color: selected === p.id ? "var(--primary)" : "var(--ink)" }}>{p.label}</span>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{p.desc}</p>
          </button>
        ))}
      </div>

      {/* Timeline */}
      {path && (
        <section className="mt-8">
          <h2 className="text-[22px] font-[650] mb-6" style={{ letterSpacing: "-0.8px" }}>
            {path.label} — Step by step
          </h2>
          <div className="relative pl-8">
            {/* Vertical line */}
            <div className="absolute left-3 top-2 bottom-2 w-[2px]" style={{ background: "var(--line)" }} />

            {path.steps.map((step, i) => (
              <div key={i} className="relative mb-6 last:mb-0">
                {/* Dot */}
                <div
                  className="absolute -left-5 top-1 h-4 w-4 rounded-full border-2"
                  style={{ borderColor: "var(--primary)", background: "var(--surface)" }}
                />
                <div className="rounded-[14px] border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-[700]" style={{ color: "var(--primary)" }}>Step {i + 1}</span>
                      <h3 className="text-[14px] font-[600] mt-0.5">{step.label}</h3>
                    </div>
                    <span className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-[600]" style={{ background: "var(--tint)", color: "var(--primary)" }}>
                      {step.time}
                    </span>
                  </div>
                  {step.source && (
                    <a href={step.source} target="_blank" rel="noopener noreferrer"
                      className="mt-2 inline-block text-[11px] font-[600]" style={{ color: "var(--primary)" }}>
                      Official source ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {!path && (
        <div className="mt-8 rounded-[16px] p-6 text-center" style={{ background: "var(--tint)" }}>
          <p className="text-[15px]" style={{ color: "var(--muted)" }}>Select a path above to see the timeline.</p>
        </div>
      )}

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Processing times are estimates based on publicly available USCIS data and may vary significantly.
        This is not legal advice. Consult an immigration attorney for your specific situation.
        Jayoti does not provide legal services or determine eligibility.
      </p>
    </div>
  );
}
