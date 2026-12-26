import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Family & Healthcare | Life in America",
  description: "Schools, childcare, visiting parents, elder resources and healthcare navigation.",
  alternates: { canonical: "/life/family" },
};

const SECTIONS = [
  {
    title: "Schools & childcare",
    items: ["Public school enrollment by district", "Indian language & cultural classes", "After-school programs", "Daycare and preschool options"],
  },
  {
    title: "Parents visiting from India",
    items: ["Visitor visa (B-2) requirements", "Travel insurance for parents", "Accessible transportation options", "Senior-friendly activities nearby"],
  },
  {
    title: "Healthcare navigation",
    items: ["Understanding health insurance plans", "Finding an Indian-language doctor", "Preventive care and immunizations", "Emergency vs urgent care"],
  },
  {
    title: "Elder & senior resources",
    items: ["Senior community centers", "Meals and social programs", "Home care services", "Legal and financial planning"],
  },
];

export default function FamilyPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Family & healthcare
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Resources for schools, parents, healthcare and family support.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {SECTIONS.map((s) => (
          <section
            key={s.title}
            className="rounded-[18px] border p-6"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <h2 className="text-[20px] font-[650] mb-4" style={{ letterSpacing: "-0.6px" }}>{s.title}</h2>
            <ul className="space-y-2.5">
              {s.items.map((item) => (
                <li key={item} className="flex items-center gap-2 text-[14px]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--primary)" }} />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Jayoti provides informational resources only. We do not provide medical advice, diagnose conditions,
        or endorse specific providers. Always consult qualified professionals.
      </p>
    </div>
  );
}
