import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Healthcare Navigation | Life in America",
  description: "Understanding US healthcare: insurance types, finding care, preventive services, and resources for visiting parents.",
  alternates: { canonical: "/life/healthcare" },
};

const INSURANCE_TYPES = [
  {
    name: "HMO",
    full: "Health Maintenance Organization",
    desc: "You pick a primary care doctor and need referrals for specialists. Care stays in-network.",
    pros: "Lower premiums, predictable copays, no surprise bills in-network",
    cons: "No out-of-network coverage, need referrals for specialists",
  },
  {
    name: "PPO",
    full: "Preferred Provider Organization",
    desc: "See any doctor without a referral. Out-of-network is covered at a higher cost.",
    pros: "Flexibility, no referrals needed, some out-of-network coverage",
    cons: "Higher premiums, deductibles can be steep",
  },
  {
    name: "EPO",
    full: "Exclusive Provider Organization",
    desc: "Like a PPO but strictly in-network. No referrals needed, but no out-of-network coverage.",
    pros: "No referrals, lower premiums than PPO",
    cons: "No out-of-network coverage except emergencies",
  },
  {
    name: "HDHP + HSA",
    full: "High Deductible Health Plan + Health Savings Account",
    desc: "Low premiums with a high deductible. Pair with a tax-advantaged HSA to save for medical costs.",
    pros: "Lowest premiums, triple tax advantage on HSA, HSA rolls over yearly",
    cons: "High out-of-pocket before insurance kicks in, not ideal if you need frequent care",
  },
];

const CARE_OPTIONS = [
  {
    title: "Primary care physician (PCP)",
    content: "Your first point of contact for all health concerns. A PCP manages preventive care, chronic conditions, and coordinates referrals. Most insurance plans require or incentivize having one. Establish a PCP early — don't wait until you're sick.",
  },
  {
    title: "Urgent care vs Emergency room",
    content: "Urgent care handles non-life-threatening issues: minor cuts, sprains, fevers, infections. Typical cost: $50–250 copay. ER is for life-threatening emergencies: chest pain, severe bleeding, difficulty breathing, stroke symptoms. ER cost: $500–3,000+ even with insurance. Rule of thumb: if it can wait until morning, it's urgent care.",
  },
  {
    title: "Telehealth",
    content: "Many plans include virtual visits for common issues — infections, rashes, prescription refills, mental health. Copays are often lower than in-person visits. Apps like Teladoc, MDLive, and your insurance's own portal are common options.",
  },
  {
    title: "Finding Indian-language doctors",
    content: "Use ZocDoc (zocdoc.com) and filter by language. Your insurance's online directory also lets you search by language. Search for \"Hindi speaking doctor near me\" or your specific language. Indian-American medical associations (AAPI) maintain physician directories by region.",
  },
];

const PREVENTIVE = [
  { item: "Annual physical", note: "Covered 100% by most plans. Blood work, blood pressure, BMI, cancer screenings by age." },
  { item: "Dental checkup", note: "Twice a year. Dental is usually a separate plan. Many employers offer it bundled." },
  { item: "Vision exam", note: "Once a year. Vision is also a separate plan. Important if you wear glasses or contacts." },
  { item: "Immunizations", note: "Flu shot (yearly), Tdap booster (every 10 years), shingles (50+), COVID boosters as recommended." },
];

const IMPORTANT_NUMBERS = [
  { number: "911", label: "Emergency (police, fire, medical)" },
  { number: "988", label: "Suicide & Crisis Lifeline (call or text)" },
  { number: "1-800-222-1222", label: "Poison Control" },
];

const LINKS = [
  { label: "Healthcare.gov — Find marketplace plans", url: "https://www.healthcare.gov/" },
  { label: "Medicare.gov — Coverage for 65+", url: "https://www.medicare.gov/" },
  { label: "Medicaid.gov — Low-income coverage", url: "https://www.medicaid.gov/" },
];

export default function HealthcarePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Healthcare navigation
      </h1>
      <p className="mt-2 text-[16px]" style={{ color: "var(--muted)" }}>
        A practical guide to understanding and using the US healthcare system.
      </p>

      {/* Insurance types */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}>
        Understanding insurance types
      </h2>
      <div className="space-y-3">
        {INSURANCE_TYPES.map((t) => (
          <div key={t.name} className="rounded-[14px] border p-5"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-baseline gap-2">
              <span className="text-[18px] font-[800]" style={{ color: "var(--primary)" }}>{t.name}</span>
              <span className="text-[13px]" style={{ color: "var(--muted)" }}>{t.full}</span>
            </div>
            <p className="mt-2 text-[14px]" style={{ color: "var(--ink)" }}>{t.desc}</p>
            <div className="mt-3 flex flex-col gap-1 text-[13px]">
              <span style={{ color: "var(--muted)" }}><span className="font-[600]" style={{ color: "#16a34a" }}>+</span> {t.pros}</span>
              <span style={{ color: "var(--muted)" }}><span className="font-[600]" style={{ color: "#dc2626" }}>−</span> {t.cons}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Finding care */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}>
        Finding care
      </h2>
      <div className="space-y-3">
        {CARE_OPTIONS.map((c) => (
          <div key={c.title} className="rounded-[14px] border p-5"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <h3 className="text-[15px] font-[650]" style={{ color: "var(--ink)" }}>{c.title}</h3>
            <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>{c.content}</p>
          </div>
        ))}
      </div>

      {/* Preventive care */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}>
        Preventive care
      </h2>
      <p className="text-[14px] mb-4" style={{ color: "var(--muted)" }}>
        Most preventive services are covered at no extra cost under ACA-compliant plans.
      </p>
      <div className="rounded-[18px] border p-5 space-y-4"
        style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        {PREVENTIVE.map((p) => (
          <div key={p.item}>
            <h3 className="text-[15px] font-[650]" style={{ color: "var(--ink)" }}>{p.item}</h3>
            <p className="text-[13px] mt-0.5" style={{ color: "var(--muted)" }}>{p.note}</p>
          </div>
        ))}
      </div>

      {/* Visiting parents */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}>
        For visiting parents
      </h2>
      <div className="rounded-[18px] border p-5"
        style={{ borderColor: "var(--line)", background: "var(--tint)" }}>
        <ul className="space-y-2 text-[14px]" style={{ color: "var(--ink)" }}>
          <li><span className="font-[650]">Travel insurance is essential.</span> US healthcare without insurance can cost thousands for a single ER visit.</li>
          <li><span className="font-[650]">Pre-existing conditions:</span> Most visitor insurance excludes them or has waiting periods. Read the policy carefully.</li>
          <li><span className="font-[650]">Out-of-pocket costs:</span> Even with visitor insurance, deductibles of $100–500 and coverage caps of $50K–150K are common. Consider plans with higher limits for extended stays.</li>
          <li><span className="font-[650]">Popular plans:</span> ICICI Lombard, Bajaj Allianz, and US-based plans like Visitors Coverage, INF Visitor Insurance.</li>
          <li><span className="font-[650]">Carry documents:</span> Insurance card, policy number, your phone number, and your home address — written in English and their preferred language.</li>
        </ul>
      </div>

      {/* Important numbers */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}>
        Important numbers
      </h2>
      <div className="flex flex-wrap gap-3">
        {IMPORTANT_NUMBERS.map((n) => (
          <a key={n.number} href={`tel:${n.number.replace(/-/g, "")}`}
            className="rounded-[14px] border px-5 py-3 text-center"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="text-[20px] font-[800]" style={{ color: "#dc2626" }}>{n.number}</div>
            <div className="text-[12px] mt-1" style={{ color: "var(--muted)" }}>{n.label}</div>
          </a>
        ))}
      </div>

      {/* Official links */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}>
        Official resources
      </h2>
      <div className="space-y-2">
        {LINKS.map((l) => (
          <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer"
            className="block rounded-[14px] border px-5 py-3 text-[14px] font-[600]"
            style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--primary)" }}>
            {l.label} ↗
          </a>
        ))}
      </div>

      {/* Related services */}
      <div className="mt-10 rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h2 className="text-[16px] font-[650] mb-3" style={{ color: "var(--ink)" }}>Find services near you</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/near-me?cat=health-wellness" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Doctors & dentists →
          </Link>
          <Link href="/near-me?cat=health-wellness" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Ayurveda & wellness →
          </Link>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-6 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[13px]" style={{ color: "var(--muted)" }}>
          <span className="font-[650]">Disclaimer:</span> This page is for informational purposes only and does not constitute medical advice.
          Always consult a qualified healthcare professional for medical decisions. Insurance details vary by plan — review your
          specific policy documents or contact your insurer directly.
        </p>
      </div>
    </div>
  );
}
