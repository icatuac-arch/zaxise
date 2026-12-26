"use client";

import Link from "next/link";

const GUIDES = [
  { label: "New to America", icon: "🛬", href: "/life/newcomers" },
  { label: "Immigration", icon: "📋", href: "/life/immigration" },
  { label: "Documents", icon: "📄", href: "/life/documents" },
  { label: "Driving", icon: "🚗", href: "/life/driving" },
  { label: "Housing", icon: "🏠", href: "/life/housing" },
  { label: "Banking", icon: "🏦", href: "/life/banking" },
  { label: "Credit Cards", icon: "💳", href: "/life/credit-cards" },
  { label: "Taxes", icon: "🧾", href: "/life/taxes" },
  { label: "Insurance", icon: "🛡️", href: "/life/insurance" },
  { label: "Healthcare", icon: "🏥", href: "/life/healthcare" },
  { label: "Schools", icon: "🎓", href: "/life/schools" },
  { label: "Family", icon: "👪", href: "/life/family" },
  { label: "Parents Visit", icon: "🧓", href: "/life/parents" },
  { label: "Money & India", icon: "💰", href: "/life/money" },
  { label: "Remittance", icon: "💸", href: "/life/remittance" },
  { label: "NRE / NRO", icon: "🏧", href: "/life/nre-nro" },
  { label: "Utilities", icon: "⚡", href: "/life/utilities" },
  { label: "Tipping", icon: "💵", href: "/life/tipping" },
  { label: "Shopping", icon: "🛍️", href: "/life/shopping" },
  { label: "Pets", icon: "🐾", href: "/life/pets" },
  { label: "Festivals", icon: "🪔", href: "/life/festivals" },
  { label: "US Holidays", icon: "🇺🇸", href: "/life/us-holidays" },
  { label: "Cultural Tips", icon: "🤝", href: "/life/cultural-differences" },
  { label: "Emergency", icon: "🚨", href: "/life/emergency" },
];

export default function LifeBand() {
  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-[10px]">
        {GUIDES.map((g) => (
          <Link
            key={g.href}
            href={g.href}
            className="group flex items-center gap-2.5 px-3 py-3 transition-colors duration-150"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--line)",
              borderRadius: 14,
            }}
          >
            <span className="text-[20px] shrink-0" aria-hidden="true">
              {g.icon}
            </span>
            <span
              className="text-[13px] font-[550] leading-tight group-hover:underline"
              style={{ color: "var(--ink)" }}
            >
              {g.label}
            </span>
          </Link>
        ))}
      </div>
      <div className="mt-4 text-center">
        <Link
          href="/life"
          className="text-[13px] font-[600]"
          style={{ color: "var(--primary)" }}
        >
          View all guides →
        </Link>
      </div>
    </div>
  );
}
