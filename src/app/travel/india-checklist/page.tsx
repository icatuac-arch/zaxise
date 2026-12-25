"use client";

import { useState } from "react";
import Link from "next/link";
import Checklist from "@/components/Checklist";

const SCENARIOS = [
  {
    id: "indian-passport",
    label: "Indian Passport holder",
    icon: "📘",
    desc: "Indian citizen with valid Indian passport and US visa",
    preDeparture: [
      { id: "ip-passport", label: "Indian passport valid for 6+ months beyond travel dates", sourceUrl: "https://www.passportindia.gov.in/" },
      { id: "ip-visa", label: "Valid US visa stamp for re-entry (or AP/advance parole if applicable)" },
      { id: "ip-tickets", label: "Round-trip flight tickets booked" },
      { id: "ip-insurance", label: "Travel insurance purchased (covers India + transit countries)" },
      { id: "ip-forex", label: "Foreign exchange — carry some INR cash + international debit/credit card" },
      { id: "ip-copies", label: "Photocopies of passport, visa, I-94, itinerary in separate bag" },
      { id: "ip-meds", label: "Prescription medications with doctor's letter" },
      { id: "ip-gifts", label: "Gifts packed (check customs limits: $800 duty-free allowance returning to US)" },
      { id: "ip-sim", label: "Indian SIM card arranged (Jio/Airtel — activate before or at airport)" },
      { id: "ip-notify", label: "Notify bank/credit card company of international travel" },
    ],
    transit: [
      { id: "ip-checkin", label: "Online check-in 24 hours before departure" },
      { id: "ip-customs", label: "Fill customs declaration form on the plane" },
      { id: "ip-arrival", label: "Immigration at Indian airport — use Indian passport" },
      { id: "ip-collect", label: "Collect luggage and clear customs" },
    ],
    returning: [
      { id: "ip-reentry", label: "Ensure US visa stamp is valid for re-entry" },
      { id: "ip-i94", label: "I-94 will be issued automatically on arrival (electronic)" },
      { id: "ip-cbp", label: "US CBP interview — have return ticket, employment letter, pay stubs ready" },
      { id: "ip-customs-us", label: "Declare items over $800 and any food items" },
    ],
  },
  {
    id: "us-passport",
    label: "US Passport holder",
    icon: "📕",
    desc: "US citizen traveling to India",
    preDeparture: [
      { id: "usp-passport", label: "US passport valid for 6+ months beyond travel dates" },
      { id: "usp-visa", label: "Indian tourist visa or valid OCI card", sourceUrl: "https://indianvisaonline.gov.in/" },
      { id: "usp-tickets", label: "Round-trip flight tickets booked" },
      { id: "usp-insurance", label: "Travel insurance purchased" },
      { id: "usp-forex", label: "INR cash + international cards. Inform bank of travel." },
      { id: "usp-copies", label: "Copies of passport, visa/OCI, tickets in separate bag" },
      { id: "usp-meds", label: "Medications with prescriptions" },
      { id: "usp-sim", label: "Indian SIM card (Jio/Airtel) — get at airport on arrival" },
      { id: "usp-register", label: "Register with US Embassy (STEP program) for safety alerts", sourceUrl: "https://step.state.gov/" },
    ],
    transit: [
      { id: "usp-checkin", label: "Online check-in 24 hours before" },
      { id: "usp-arrival", label: "Immigration — use US passport + Indian visa/OCI" },
      { id: "usp-bio", label: "Biometrics may be required at Indian immigration" },
      { id: "usp-customs", label: "Clear customs — declare electronics, gifts over limits" },
    ],
    returning: [
      { id: "usp-reentry", label: "Re-entry to US — use US passport (no visa needed for citizens)" },
      { id: "usp-global", label: "Consider Global Entry for faster CBP processing", sourceUrl: "https://www.cbp.gov/travel/trusted-traveler-programs/global-entry" },
      { id: "usp-declare", label: "Declare food items, spices, pickles (some restricted)" },
    ],
  },
  {
    id: "oci",
    label: "OCI Card holder",
    icon: "🇮🇳",
    desc: "US citizen or permanent resident with OCI card",
    preDeparture: [
      { id: "oci-passport", label: "Foreign passport (US/other) valid for 6+ months" },
      { id: "oci-card", label: "OCI card — carry physical card + photocopy" },
      { id: "oci-old", label: "If OCI was re-issued: carry old AND new OCI cards" },
      { id: "oci-tickets", label: "Flight tickets booked" },
      { id: "oci-insurance", label: "Travel insurance" },
      { id: "oci-forex", label: "INR cash + cards" },
      { id: "oci-copies", label: "Copies of everything in separate bag" },
      { id: "oci-sim", label: "Indian SIM card arranged" },
    ],
    transit: [
      { id: "oci-checkin", label: "Online check-in — airline may ask for OCI number" },
      { id: "oci-arrival", label: "Immigration — use foreign passport + OCI card" },
      { id: "oci-line", label: "Use OCI/Indian passport line (usually faster)" },
      { id: "oci-customs", label: "Clear customs" },
    ],
    returning: [
      { id: "oci-reentry", label: "Return to US — use US passport / green card" },
      { id: "oci-declare", label: "Declare items and food at US customs" },
    ],
  },
  {
    id: "unsure",
    label: "Not sure / Other",
    icon: "❓",
    desc: "On H-1B, L-1, F-1, or other visa — need guidance",
    preDeparture: [
      { id: "un-status", label: "Confirm your current immigration status and visa validity" },
      { id: "un-stamp", label: "Check if your US visa stamp is valid for re-entry" },
      { id: "un-travel", label: "If visa stamp expired: get visa stamped at US consulate in India BEFORE returning", sourceUrl: "https://www.ustraveldocs.com/" },
      { id: "un-employer", label: "Inform employer of travel — get support letter for visa interview if needed" },
      { id: "un-h1b", label: "H-1B: carry I-797 approval notice, recent pay stubs, employment letter" },
      { id: "un-f1", label: "F-1: carry I-20 with valid travel signature (within 1 year)", context: "Get DSO signature before traveling" },
      { id: "un-ap", label: "If pending I-485: carry Advance Parole (AP) document" },
      { id: "un-tickets", label: "Book tickets, insurance, forex, SIM card" },
    ],
    transit: [
      { id: "un-india", label: "Indian immigration — use Indian passport if Indian citizen, or foreign passport + visa" },
      { id: "un-customs", label: "Clear customs" },
    ],
    returning: [
      { id: "un-reentry", label: "CRITICAL: Ensure valid visa stamp OR advance parole for US re-entry" },
      { id: "un-port", label: "CBP may ask detailed questions — have all documents ready" },
      { id: "un-lawyer", label: "If unsure about re-entry: consult immigration attorney BEFORE traveling" },
    ],
  },
];

export default function IndiaChecklistPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const scenario = SCENARIOS.find((s) => s.id === selected);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/travel" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Travel
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        India trip checklist
      </h1>
      <p className="mt-2 text-[16px]" style={{ color: "var(--muted)" }}>
        Select your document situation for a personalized travel checklist.
      </p>

      {/* Scenario selector */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {SCENARIOS.map((s) => (
          <button key={s.id} onClick={() => setSelected(s.id)}
            className="flex items-start gap-3 rounded-[16px] border p-5 text-left transition-all"
            style={{
              borderColor: selected === s.id ? "var(--primary)" : "var(--line)",
              background: selected === s.id ? "var(--tint)" : "var(--surface)",
              boxShadow: selected === s.id ? "0 0 0 3px var(--selection)" : undefined,
            }}>
            <span className="text-[28px]">{s.icon}</span>
            <div>
              <h3 className="text-[16px] font-[650]" style={{ color: selected === s.id ? "var(--primary)" : "var(--ink)" }}>
                {s.label}
              </h3>
              <p className="mt-0.5 text-[13px]" style={{ color: "var(--muted)" }}>{s.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {scenario && (
        <div className="mt-8 space-y-6">
          <section className="rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <h2 className="text-[20px] font-[650] mb-4" style={{ letterSpacing: "-0.6px" }}>
              ✈️ Pre-departure
            </h2>
            <Checklist storageKey={`jayoti-india-${scenario.id}-pre`} items={scenario.preDeparture} />
          </section>

          <section className="rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <h2 className="text-[20px] font-[650] mb-4" style={{ letterSpacing: "-0.6px" }}>
              🛬 Transit & arrival
            </h2>
            <Checklist storageKey={`jayoti-india-${scenario.id}-transit`} items={scenario.transit} />
          </section>

          <section className="rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <h2 className="text-[20px] font-[650] mb-4" style={{ letterSpacing: "-0.6px" }}>
              🔄 Returning to US
            </h2>
            <Checklist storageKey={`jayoti-india-${scenario.id}-return`} items={scenario.returning} />
          </section>
        </div>
      )}

      {!scenario && (
        <div className="mt-8 rounded-[16px] p-6 text-center" style={{ background: "var(--tint)" }}>
          <p className="text-[15px]" style={{ color: "var(--muted)" }}>
            Select your document situation above for a personalized checklist.
          </p>
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <Link href="/travel/usa-to-india" className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
          Full USA to India guide →
        </Link>
        <Link href="/life/documents" className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
          OCI & passport resources →
        </Link>
      </div>

      <p className="mt-6 text-[12px]" style={{ color: "var(--muted)" }}>
        Immigration rules change frequently. This checklist is for general guidance — always verify current
        requirements with official sources. Jayoti does not provide legal or immigration advice.
        Your checklist progress is stored locally in your browser.
      </p>
    </div>
  );
}
