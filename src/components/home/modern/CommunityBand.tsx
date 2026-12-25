"use client";

import Link from "next/link";

const TOPICS = [
  {
    title: "Local essentials",
    items: ["Indian groceries & dining", "Local services & classifieds"],
    href: "/near-me",
  },
  {
    title: "Community & culture",
    items: ["Temples & associations", "Volunteering & classes"],
    href: "/classifieds",
  },
  {
    title: "Money & India",
    items: ["Remittance & banking", "Property & inheritance"],
    href: "/life/money",
  },
  {
    title: "Science & discovery",
    items: ["Astronomy & NASA", "Moon phases & eclipses"],
    href: "/time",
  },
];

export default function CommunityBand() {
  return (
    <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
      {TOPICS.map((t) => (
        <section key={t.title} className="border-t pt-4" style={{ borderColor: "var(--line)" }}>
          <h3 className="text-[20px] font-[650] mb-2" style={{ letterSpacing: "-0.8px" }}>{t.title}</h3>
          <p className="text-[14px] leading-[1.65] mb-3" style={{ color: "var(--muted)" }}>
            {t.items.join(" · ")}
          </p>
          <Link href={t.href} className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
            Explore →
          </Link>
        </section>
      ))}
    </div>
  );
}
