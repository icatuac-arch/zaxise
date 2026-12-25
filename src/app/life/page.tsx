import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Life in America — Practical Guides | Jayoti",
  description: "Practical guides for settling in, managing documents and supporting family in America.",
};

const GUIDES = [
  {
    title: "Immigration & documents",
    desc: "OCI, passport, visa, green card — official processes and checklists.",
    href: "/life/documents",
    icon: "📄",
  },
  {
    title: "New to America",
    desc: "First 90 days checklist — SSN, driving license, banking, housing, healthcare.",
    href: "/life/newcomers",
    icon: "🏠",
  },
  {
    title: "Money across borders",
    desc: "Remittance, NRE/NRO accounts, cross-border tax resources, rent vs. buy.",
    href: "/life/money",
    icon: "💰",
  },
  {
    title: "Family & healthcare",
    desc: "Schools, childcare, visiting parents, elder resources, healthcare navigation.",
    href: "/life/family",
    icon: "👨‍👩‍👧‍👦",
  },
  {
    title: "Parents visiting from India",
    desc: "Visa, insurance, transport, accessibility, food, emergency contacts — interactive checklist.",
    href: "/life/parents",
    icon: "✈️",
  },
  {
    title: "Emergency resources",
    desc: "911, poison control, crisis lines, Indian consulate directory. Save and share these numbers.",
    href: "/life/emergency",
    icon: "🚨",
  },
  {
    title: "NRE vs NRO accounts",
    desc: "Complete comparison of NRE and NRO accounts — repatriation, tax, FBAR, and which banks offer them.",
    href: "/life/nre-nro",
    icon: "🏦",
  },
  {
    title: "Immigration timelines",
    desc: "Step-by-step timelines for H-1B, Green Card, H-4 EAD, and OCI with official source links.",
    href: "/life/immigration",
    icon: "📋",
  },
];

export default function LifePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Make everyday life simpler.
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Practical guides for settling in, managing documents and supporting family.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <Link
            key={g.href}
            href={g.href}
            className="group rounded-[20px] border p-6 transition-all hover:shadow-lg"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <span className="text-[32px]">{g.icon}</span>
            <h2 className="mt-3 text-[22px] font-[650]" style={{ letterSpacing: "-0.8px" }}>{g.title}</h2>
            <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>{g.desc}</p>
            <span className="mt-4 inline-block text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
              Explore →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
