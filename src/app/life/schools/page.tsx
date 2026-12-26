import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "School Enrollment Guide | Life in America",
  description: "A practical guide to enrolling your child in US schools, understanding school types, ESL programs, and Indian enrichment options.",
  alternates: { canonical: "/life/schools" },
};

const SCHOOL_TYPES = [
  {
    type: "Public schools",
    desc: "Free, government-funded schools assigned by your home address (school district). Every child in the US has the right to attend their local public school regardless of immigration status.",
  },
  {
    type: "Private schools",
    desc: "Independently operated, tuition-based schools. They set their own curriculum and admission standards. Tuition can range from $5,000 to $40,000+ per year.",
  },
  {
    type: "Charter schools",
    desc: "Publicly funded but independently operated. Free to attend, but admission may be by lottery. They often have specialized curricula (STEM, arts, language immersion).",
  },
  {
    type: "Magnet schools",
    desc: "Public schools with specialized programs (science, performing arts, IB). They draw students from across the district and may have competitive admission.",
  },
];

const ENROLLMENT_DOCS = [
  {
    doc: "Proof of address",
    desc: "Utility bill, lease agreement, or mortgage statement showing your address within the school district.",
  },
  {
    doc: "Immunization records",
    desc: "Up-to-date vaccination records. Requirements vary by state. Your pediatrician can help you get the right immunizations and documentation.",
  },
  {
    doc: "Previous school records",
    desc: "Report cards, transcripts, or transfer certificates from your child's previous school (in India or elsewhere). Translations may be needed.",
  },
  {
    doc: "Birth certificate",
    desc: "To verify your child's age and identity. A passport can often be used as an alternative.",
  },
];

const ENRICHMENT = [
  {
    title: "Weekend language schools",
    desc: "Many Indian communities run weekend schools teaching Hindi, Tamil, Telugu, Kannada, Marathi, and other languages. Check local temples and cultural associations.",
  },
  {
    title: "Music & dance classes",
    desc: "Carnatic/Hindustani music, Bharatanatyam, Kathak, and other classical arts are widely taught in Indian communities across the US.",
  },
  {
    title: "Math enrichment programs",
    desc: "Programs like Kumon, Mathnasium, Russian School of Mathematics, and Art of Problem Solving are popular for supplemental math education.",
  },
];

const RESOURCES = [
  {
    label: "GreatSchools.org",
    desc: "School ratings, reviews, and comparison tools based on test scores and other metrics.",
    href: "https://www.greatschools.org/",
  },
  {
    label: "Niche.com",
    desc: "Rankings and reviews for K-12 schools, with filters for academics, diversity, and extracurriculars.",
    href: "https://www.niche.com/k12/",
  },
  {
    label: "Your local school district",
    desc: "Search for \"[your city] school district\" to find enrollment info, school boundaries, bus routes, and calendars.",
    href: null,
  },
];

export default function SchoolsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        School enrollment guide
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Everything Indian families need to know about enrolling children in US schools.
      </p>

      {/* How US schools work */}
      <section className="mt-8">
        <h2 className="text-[22px] font-[650]" style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}>
          How US schools work
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>
          The US education system is organized into elementary (K-5), middle (6-8), and high school (9-12).
          School assignment is typically based on your home address.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {SCHOOL_TYPES.map((s) => (
            <div
              key={s.type}
              className="rounded-[14px] border p-5"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <h3 className="text-[16px] font-[650]" style={{ color: "var(--ink)" }}>{s.type}</h3>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What you need to enroll */}
      <section
        className="mt-10 rounded-[18px] border p-6"
        style={{ borderColor: "var(--line)", background: "var(--tint)" }}
      >
        <h2 className="text-[20px] font-[650]" style={{ letterSpacing: "-0.6px", color: "var(--ink)" }}>
          What you need to enroll
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>
          Visit your local school or district office with the following documents. Requirements may
          vary slightly by state and district.
        </p>
        <div className="mt-4 space-y-3">
          {ENROLLMENT_DOCS.map((d) => (
            <div
              key={d.doc}
              className="rounded-[14px] border p-4"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <h3 className="text-[15px] font-[650]" style={{ color: "var(--ink)" }}>{d.doc}</h3>
              <p className="mt-1 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>{d.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ESL / ELL programs */}
      <section
        className="mt-10 rounded-[18px] border p-6"
        style={{ borderColor: "var(--line)", background: "var(--surface)" }}
      >
        <h2 className="text-[20px] font-[650]" style={{ letterSpacing: "-0.6px", color: "var(--ink)" }}>
          ESL / ELL programs
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>
          If your child is still developing English proficiency, public schools are required to provide
          English as a Second Language (ESL) or English Language Learner (ELL) support at no cost.
          Your child will be assessed during enrollment, and the school will create an appropriate
          support plan. These programs are designed to help students succeed academically while
          building English fluency.
        </p>
      </section>

      {/* Indian enrichment */}
      <section className="mt-10">
        <h2 className="text-[22px] font-[650]" style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}>
          Indian enrichment options
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>
          Beyond regular school, many Indian families supplement their children's education with
          cultural and academic programs.
        </p>
        <div className="mt-5 space-y-4">
          {ENRICHMENT.map((e) => (
            <div
              key={e.title}
              className="rounded-[14px] border p-5"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <h3 className="text-[16px] font-[650]" style={{ color: "var(--ink)" }}>{e.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>{e.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Helpful resources */}
      <section className="mt-10">
        <h2 className="text-[22px] font-[650]" style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}>
          Helpful resources
        </h2>
        <div className="mt-5 space-y-4">
          {RESOURCES.map((r) => (
            <div
              key={r.label}
              className="rounded-[14px] border p-5"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <h3 className="text-[16px] font-[650]" style={{ color: "var(--ink)" }}>{r.label}</h3>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>{r.desc}</p>
              {r.href && (
                <a
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-[13px] font-[600]"
                  style={{ color: "var(--primary)" }}
                >
                  Visit {r.label} ↗
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Disclaimer */}
      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Jayoti does not enroll students, guarantee school placement, or provide educational
        consulting. This page is for informational reference only. Requirements vary by state
        and district. Always contact your local school or district office for current enrollment
        procedures.
      </p>
    </div>
  );
}
