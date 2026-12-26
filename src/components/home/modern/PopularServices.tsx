"use client";

import Link from "next/link";
import { useMetro } from "@/lib/MetroContext";

const SERVICES = [
  { icon: "⚖️", label: "Immigration Attorney", category: "Financial & Legal", href: "/near-me/professionals" },
  { icon: "📄", label: "OCI / Passport Photos", category: "Financial & Legal", href: "/life/documents" },
  { icon: "🕉️", label: "Pandit / Puja Services", category: "Religious & Community", href: "/near-me/temples" },
  { icon: "📊", label: "Indian Tax CPA", category: "Financial & Legal", href: "/near-me/professionals" },
  { icon: "🍽️", label: "Indian Restaurants", category: "Food & Catering", href: "/near-me/veg-food" },
  { icon: "💍", label: "Wedding Planner", category: "Wedding & Events", href: "/classifieds" },
  { icon: "🎵", label: "Music / Dance Classes", category: "Lessons/Tuitions", href: "/near-me/classes" },
  { icon: "🏠", label: "Indian Realtor", category: "Real Estate", href: "/near-me/professionals" },
];

export default function PopularServices() {
  const { metro, metroLabel } = useMetro();

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[26px] font-[650]" style={{ letterSpacing: "-1px" }}>
          {metro ? `Popular in ${metroLabel}` : "Most searched services"}
        </h2>
        <Link href="/near-me" className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
          All services →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SERVICES.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="flex items-center gap-3 rounded-[14px] border px-4 py-3 transition-all hover:shadow-md"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <span className="text-[22px]">{s.icon}</span>
            <div className="min-w-0">
              <span className="block text-[13px] font-[650] leading-tight">{s.label}</span>
              <span className="block text-[10px] truncate" style={{ color: "var(--muted)" }}>{s.category}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
