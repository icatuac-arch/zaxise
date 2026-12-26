import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Life in America — Practical Guides",
  description: "Practical guides for settling in, managing documents and supporting family in America.",
  alternates: { canonical: "/life" },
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
  {
    title: "Tax resources for NRIs",
    desc: "W-2, 1099, FBAR, FATCA, DTAA — key forms and deadlines for US-India tax compliance.",
    href: "/life/taxes",
    icon: "📊",
  },
  {
    title: "Getting your driving license",
    desc: "Step-by-step DMV guide — documents, written test, road test, and tips for Indian drivers.",
    href: "/life/driving",
    icon: "🚗",
  },
  {
    title: "Banking & credit",
    desc: "Open a US bank account, build credit from scratch, understand FICO scores.",
    href: "/life/banking",
    icon: "💳",
  },
  {
    title: "School enrollment",
    desc: "Public schools, enrollment requirements, ESL programs, and Indian enrichment options.",
    href: "/life/schools",
    icon: "🏫",
  },
  {
    title: "Healthcare navigation",
    desc: "Insurance types, finding care, urgent vs ER, and tips for visiting parents.",
    href: "/life/healthcare",
    icon: "🏥",
  },
  {
    title: "Indian festival calendar",
    desc: "Major Indian festivals with 2027 dates, descriptions, and how they're celebrated in America.",
    href: "/life/festivals",
    icon: "🪔",
  },
  {
    title: "Finding housing",
    desc: "Apartment search, lease terms, renter rights, and tips for first-time renters from India.",
    href: "/life/housing",
    icon: "🏘️",
  },
  {
    title: "Insurance in America",
    desc: "Health, auto, renters, life, and visitor insurance — what you need and what it costs.",
    href: "/life/insurance",
    icon: "🛡️",
  },
  {
    title: "Setting up utilities",
    desc: "Electricity, internet, gas, water, phone — how to set up and monthly cost estimates.",
    href: "/life/utilities",
    icon: "⚡",
  },
  {
    title: "Tipping in America",
    desc: "When and how much to tip — restaurants, delivery, services, and when NOT to tip.",
    href: "/life/tipping",
    icon: "💵",
  },
  {
    title: "Cultural differences",
    desc: "12 key differences between India and America — personal space, punctuality, small talk, and more.",
    href: "/life/cultural-differences",
    icon: "🌍",
  },
  {
    title: "US federal holidays",
    desc: "All 11 federal holidays with 2027 dates, what's open/closed, and PTO culture.",
    href: "/life/us-holidays",
    icon: "🎆",
  },
  {
    title: "Pet ownership",
    desc: "Adopting vs buying, costs, apartment policies, and American pet culture.",
    href: "/life/pets",
    icon: "🐕",
  },
  {
    title: "Shopping in America",
    desc: "Major retailers, outlet malls, sales tax, return policies, and best times to shop.",
    href: "/life/shopping",
    icon: "🛍️",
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
