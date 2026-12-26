"use client";

import Link from "next/link";
import Checklist from "@/components/Checklist";

const PRE_ARRIVAL = [
  { id: "visa", label: "B-2 visitor visa or valid visa stamp", context: "Apply well in advance. Processing times vary.", sourceUrl: "https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html" },
  { id: "insurance", label: "Travel and health insurance for parents", context: "Strongly recommended — US healthcare is expensive without insurance. Compare plans specifically for visiting parents. Note: most visitor plans exclude pre-existing conditions, routine dental, and vision." },
  { id: "meds", label: "Pack prescription medications with documentation", context: "Bring prescriptions in original packaging with doctor's letter in English." },
  { id: "copies", label: "Make copies of passport, visa, insurance policy", context: "Keep digital copies in email and physical copies in separate bags." },
  { id: "emergency", label: "Share emergency contacts and your address", context: "Give parents a card with your address, phone, and nearest hospital in English and their language." },
  { id: "sim", label: "Arrange a US SIM card or international plan", context: "Pre-activate before arrival so they can contact you from the airport." },
];

const DURING_STAY = [
  { id: "transport", label: "Plan local transportation", context: "Assess if parents can use Uber/Lyft or if you'll drive. Research accessible transit options." },
  { id: "food", label: "Stock up on familiar food and ingredients", context: "Indian groceries, spices, snacks. Find nearby Indian restaurants for variety." },
  { id: "weather", label: "Prepare for weather differences", context: "Warm clothing if winter. AC guidance if summer. Layers for unpredictable weather." },
  { id: "activities", label: "Plan activities and social connections", context: "Local temple visits, Indian community events, parks, library. Avoid isolation." },
  { id: "medical", label: "Schedule any needed medical appointments", context: "Dental, vision, specialist visits while insurance is active. Bring medical history." },
  { id: "pharmacy", label: "Locate nearby pharmacy and urgent care", context: "Show parents where CVS/Walgreens is. Save urgent care address in their phone." },
];

const ACCESSIBILITY = [
  { id: "mobility", label: "Assess mobility needs at home", context: "Grab bars in bathroom, non-slip mats, adequate lighting, ground-floor access if needed." },
  { id: "language", label: "Language support for daily tasks", context: "Google Translate app. Label common items in their language. Teach basic emergency English." },
  { id: "alone", label: "Safety plan when parents are home alone", context: "Written instructions for stove, thermostat, door locks. Neighbor's number for emergencies." },
  { id: "senior", label: "Explore local senior programs", context: "Community centers, senior groups, walking clubs. Good for socialization during long visits." },
];

export default function ParentsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Parents visiting from India
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        A practical checklist for hosting your parents. Check off items as you go — progress saves locally.
      </p>

      <div className="mt-8 space-y-8">
        <section className="rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <h2 className="text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Before they arrive</h2>
          <Checklist storageKey="jayoti-parents-pre" items={PRE_ARRIVAL} />
        </section>

        <section className="rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <h2 className="text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>During their stay</h2>
          <Checklist storageKey="jayoti-parents-during" items={DURING_STAY} />
        </section>

        <section className="rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <h2 className="text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Accessibility & comfort</h2>
          <Checklist storageKey="jayoti-parents-access" items={ACCESSIBILITY} />
        </section>
      </div>

      {/* Visitor insurance exclusions */}
      <div className="mt-8 rounded-[18px] border p-6" style={{ borderColor: "#f59e0b", background: "rgba(245,158,11,0.06)" }}>
        <h3 className="text-[16px] font-[650] mb-3" style={{ color: "var(--ink)" }}>What visitor plans typically do NOT cover</h3>
        <ul className="space-y-2 text-[14px]" style={{ color: "var(--muted)" }}>
          <li><strong style={{ color: "var(--ink)" }}>Routine dental and vision</strong></li>
          <li><strong style={{ color: "var(--ink)" }}>Pre-existing conditions</strong> — some plans offer limited acute-onset cover only</li>
          <li><strong style={{ color: "var(--ink)" }}>Routine / preventive check-ups</strong></li>
          <li><strong style={{ color: "var(--ink)" }}>Elective or planned treatment</strong></li>
          <li><strong style={{ color: "var(--ink)" }}>Pregnancy / childbirth</strong> — unless expressly included in the policy</li>
        </ul>
        <div className="mt-4 pt-3 space-y-2 text-[13px]" style={{ borderTop: "1px solid var(--line)", color: "var(--muted)" }}>
          <p><strong style={{ color: "var(--ink)" }}>I-94 admission period:</strong> Typically 6 months for B-2 visitors. Extension is possible but risky — apply well before expiry.</p>
          <p><strong style={{ color: "var(--ink)" }}>Cash declaration:</strong> If your parents bring $10,000 or more in cash (or equivalent), they must declare it on the customs form at entry.</p>
        </div>
        <p className="mt-3 text-[11px]" style={{ color: "var(--muted)" }}>Reviewed Dec 26, 2026. Always read the specific policy document before purchasing.</p>
      </div>

      <div className="mt-8 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <h3 className="text-[16px] font-[650] mb-2">Emergency contacts to save</h3>
        <ul className="space-y-1 text-[14px]" style={{ color: "var(--muted)" }}>
          <li>911 — Police, fire, medical emergency</li>
          <li>211 — Social services and community resources</li>
          <li>Indian Embassy/Consulate — for passport/visa emergencies</li>
          <li>Poison Control: 1-800-222-1222</li>
        </ul>
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        This guide is for general reference. Requirements vary by state, visa status, and individual circumstances.
        Jayoti does not provide legal, medical, or immigration advice.
      </p>
    </div>
  );
}
