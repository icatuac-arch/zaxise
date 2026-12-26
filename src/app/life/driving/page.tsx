import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Driving License Guide | Life in America",
  description: "How to get a US driving license — requirements by state, documents needed, written test, road test, and tips for Indian drivers.",
  alternates: { canonical: "/life/driving" },
};

const STEPS = [
  {
    step: 1,
    title: "Gather required documents",
    items: [
      "Passport with valid US visa",
      "I-94 arrival record (print from cbp.gov)",
      "Social Security Number (SSN) or SSN denial letter",
      "Two proofs of residency (utility bill, bank statement, lease)",
      "I-20 or DS-2019 (if on student/exchange visa)",
    ],
    tip: "Requirements vary by state. Check your state DMV website before visiting.",
  },
  {
    step: 2,
    title: "Study for the written test",
    items: [
      "Download your state's driver handbook (free from DMV website)",
      "Focus on road signs, right-of-way rules, speed limits",
      "Practice with free online tests (DMV.org, driving-tests.org)",
      "Key differences from India: right-hand driving, full stops at stop signs, school bus laws",
    ],
    tip: "Some states offer the test in Hindi or other Indian languages. Ask at your DMV.",
  },
  {
    step: 3,
    title: "Visit the DMV",
    items: [
      "Many DMVs require an appointment — book online",
      "Bring ALL documents (originals, not copies)",
      "Pay the application fee ($20-$90 depending on state)",
      "Take the vision test",
      "Take the written/knowledge test",
      "Get a learner's permit if you pass",
    ],
    tip: "Go early in the week. Avoid month-end when it's busiest.",
  },
  {
    step: 4,
    title: "Practice driving",
    items: [
      "With a learner's permit, practice with a licensed driver in the car",
      "Get comfortable with right-hand driving",
      "Practice parking (parallel, perpendicular, and backing up)",
      "Learn your test route if possible (search YouTube for your DMV location)",
      "Consider professional driving lessons ($50-$80/hour)",
    ],
    tip: "Key habit changes from India: use turn signals always, full stop at stop signs, yield to pedestrians.",
  },
  {
    step: 5,
    title: "Take the road test",
    items: [
      "Schedule road test appointment at DMV",
      "Bring a registered, insured vehicle in good condition",
      "The examiner will test: turns, lane changes, parking, intersections, speed control",
      "Common failures: not checking mirrors, rolling stops, wide turns, speeding",
      "If you fail, you can retake after a waiting period (varies by state)",
    ],
    tip: "Stay calm. Exaggerate mirror checks. Drive slightly under the speed limit.",
  },
];

const NO_TAX_STATES = ["Alaska", "Florida", "Nevada", "New Hampshire", "South Dakota", "Tennessee", "Texas", "Washington", "Wyoming"];

export default function DrivingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Getting your driving license
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Step-by-step guide for getting a US driving license. Essential for most of America.
      </p>

      <div className="mt-6 rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <h3 className="text-[15px] font-[650] mb-1">Can I drive with my Indian license?</h3>
        <p className="text-[14px]" style={{ color: "var(--muted)" }}>
          Some states allow driving with an International Driving Permit (IDP) + Indian license for a limited period
          (usually 30-90 days). But you&apos;ll need a US license for long-term stays. An IDP is NOT a substitute
          for a US license — it&apos;s only a translation document.
        </p>
      </div>

      <div className="mt-8 space-y-6">
        {STEPS.map((s) => (
          <section key={s.step} className="rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-center gap-3 mb-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-[800] text-white"
                style={{ background: "var(--primary)" }}>{s.step}</span>
              <h2 className="text-[20px] font-[650]" style={{ letterSpacing: "-0.6px" }}>{s.title}</h2>
            </div>
            <ul className="space-y-2 mb-3">
              {s.items.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[14px]">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--primary)" }} />
                  {item}
                </li>
              ))}
            </ul>
            <div className="rounded-lg px-3 py-2 text-[13px]" style={{ background: "var(--tint)", color: "var(--primary)" }}>
              💡 {s.tip}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8 rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h2 className="text-[18px] font-[650] mb-3">Helpful links</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <a href="https://www.usa.gov/drivers-license" target="_blank" rel="noopener noreferrer"
            className="rounded-lg border px-4 py-3 transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)" }}>
            <span className="block text-[14px] font-[500]">USA.gov — Driver&apos;s License ↗</span>
            <span className="block text-[11px] mt-0.5" style={{ color: "var(--primary)" }}>Official source</span>
          </a>
          <a href="https://www.dmv.org/" target="_blank" rel="noopener noreferrer"
            className="rounded-lg border px-4 py-3 transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)" }}>
            <span className="block text-[14px] font-[500]">DMV.org — Practice Tests ↗</span>
            <span className="block text-[11px] mt-0.5" style={{ color: "var(--muted)" }}>Third-party resource (not a government site)</span>
          </a>
        </div>
      </div>

      {/* Related services */}
      <div className="mt-10 rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h2 className="text-[16px] font-[650] mb-3" style={{ color: "var(--ink)" }}>Find services near you</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/near-me?cat=money-legal" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Legal & document services →
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          <span className="font-[650]">Disclaimer:</span> This guide is for informational purposes only and does not constitute
          legal advice. Requirements vary significantly by state. Verify all information with your specific state DMV website
          before making decisions. Jayoti does not provide legal advice or determine eligibility.
        </p>
      </div>
    </div>
  );
}
