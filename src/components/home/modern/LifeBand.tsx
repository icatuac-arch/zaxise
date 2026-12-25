"use client";

import Link from "next/link";

const TOPICS = [
  {
    title: "Immigration & documents",
    items: ["Visas & Green Card", "OCI & passport"],
    href: "/life/documents",
  },
  {
    title: "Education & scholarships",
    items: ["College planning", "Student resources"],
    href: "/life/newcomers",
  },
  {
    title: "New to America",
    items: ["First 90 days", "Driving license & SSN"],
    href: "/life/newcomers",
  },
  {
    title: "Family & healthcare",
    items: ["Schools & childcare", "Parents & visitor insurance"],
    href: "/life/family",
  },
];

export default function LifeBand() {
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
