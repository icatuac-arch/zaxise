"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

/* ------------------------------------------------------------------ */
/*  Guide data                                                         */
/* ------------------------------------------------------------------ */

interface Guide {
  slug: string;
  title: string;
  desc: string;
  href: string;
  icon: string;
}

const ALL_GUIDES: Guide[] = [
  { slug: "newcomers",           title: "New to America",           desc: "First 90 days checklist — SSN, driving license, banking, housing, healthcare.",                          href: "/life/newcomers",            icon: "🏠" },
  { slug: "housing",             title: "Finding housing",          desc: "Apartment search, lease terms, renter rights, and tips for first-time renters from India.",              href: "/life/housing",              icon: "🏘️" },
  { slug: "utilities",           title: "Setting up utilities",     desc: "Electricity, internet, gas, water, phone — how to set up and monthly cost estimates.",                  href: "/life/utilities",            icon: "⚡" },
  { slug: "driving",             title: "Getting your driving license", desc: "Step-by-step DMV guide — documents, written test, road test, and tips for Indian drivers.",         href: "/life/driving",              icon: "🚗" },
  { slug: "documents",           title: "Immigration & documents",  desc: "OCI, passport, visa, green card — official processes and checklists.",                                  href: "/life/documents",            icon: "📄" },
  { slug: "visa-immigration",    title: "Immigration timelines",    desc: "Step-by-step timelines for H-1B, Green Card, H-4 EAD, and OCI with official source links.",            href: "/life/immigration",          icon: "📋" },
  { slug: "money",               title: "Money across borders",     desc: "Remittance, NRE/NRO accounts, cross-border tax resources, rent vs. buy.",                               href: "/life/money",                icon: "💰" },
  { slug: "taxes",               title: "Tax resources for NRIs",   desc: "W-2, 1099, FBAR, FATCA, DTAA — key forms and deadlines for US-India tax compliance.",                   href: "/life/taxes",                icon: "📊" },
  { slug: "nre-nro",             title: "NRE vs NRO accounts",      desc: "Complete comparison of NRE and NRO accounts — repatriation, tax, FBAR, and which banks offer them.",    href: "/life/nre-nro",              icon: "🏦" },
  { slug: "banking",              title: "Banking & credit",         desc: "Open a US bank account, build credit from scratch, understand FICO scores.",                            href: "/life/banking",              icon: "💳" },
  { slug: "credit-cards",        title: "Credit cards for newcomers", desc: "Secured cards, no-SSN options, and a credit-building timeline for new arrivals.",                     href: "/life/credit-cards",         icon: "💳" },
  { slug: "remittance",          title: "Remittance",               desc: "Best ways to send money between the US and India — fees, speed, and tax implications.",                 href: "/life/remittance",           icon: "💸" },
  { slug: "family",              title: "Family & healthcare",      desc: "Schools, childcare, visiting parents, elder resources, healthcare navigation.",                          href: "/life/family",               icon: "👨‍👩‍👧‍👦" },
  { slug: "school-enrollment",   title: "School enrollment",        desc: "Public schools, enrollment requirements, ESL programs, and Indian enrichment options.",                  href: "/life/schools",              icon: "🏫" },
  { slug: "parents",             title: "Parents visiting from India", desc: "Visa, insurance, transport, accessibility, food, emergency contacts — interactive checklist.",        href: "/life/parents",              icon: "✈️" },
  { slug: "healthcare",          title: "Healthcare navigation",    desc: "Insurance types, finding care, urgent vs ER, and tips for visiting parents.",                            href: "/life/healthcare",           icon: "🏥" },
  { slug: "insurance",           title: "Insurance in America",     desc: "Health, auto, renters, life, and visitor insurance — what you need and what it costs.",                  href: "/life/insurance",            icon: "🛡️" },
  { slug: "shopping",            title: "Shopping in America",      desc: "Major retailers, outlet malls, sales tax, return policies, and best times to shop.",                     href: "/life/shopping",             icon: "🛍️" },
  { slug: "tipping",             title: "Tipping in America",       desc: "When and how much to tip — restaurants, delivery, services, and when NOT to tip.",                       href: "/life/tipping",              icon: "💵" },
  { slug: "cultural-tips",       title: "Cultural differences",     desc: "12 key differences between India and America — personal space, punctuality, small talk, and more.",      href: "/life/cultural-differences", icon: "🌍" },
  { slug: "pets",                title: "Pet ownership",            desc: "Adopting vs buying, costs, apartment policies, and American pet culture.",                                href: "/life/pets",                 icon: "🐕" },
  { slug: "us-holidays",         title: "US federal holidays",      desc: "All 11 federal holidays with 2027 dates, what's open/closed, and PTO culture.",                         href: "/life/us-holidays",          icon: "🎆" },
  { slug: "festivals",           title: "Indian festival calendar", desc: "Major Indian festivals with 2027 dates, descriptions, and how they're celebrated in America.",           href: "/life/festivals",            icon: "🪔" },
  { slug: "emergency",           title: "Emergency resources",      desc: "911, poison control, crisis lines, Indian consulate directory. Save and share these numbers.",           href: "/life/emergency",            icon: "🚨" },
];

/* ------------------------------------------------------------------ */
/*  Categories                                                         */
/* ------------------------------------------------------------------ */

interface Category {
  label: string;
  slugs: string[];
}

const CATEGORIES: Category[] = [
  { label: "Arrive & Settle",       slugs: ["newcomers", "housing", "utilities", "driving", "documents"] },
  { label: "Immigration & Docs",    slugs: ["visa-immigration", "documents"] },
  { label: "Money & Tax",           slugs: ["money", "taxes", "nre-nro", "banking", "credit-cards", "remittance"] },
  { label: "Family & Schools",      slugs: ["family", "school-enrollment", "parents"] },
  { label: "Health",                slugs: ["healthcare", "insurance"] },
  { label: "Home & Daily Life",     slugs: ["shopping", "tipping", "cultural-tips", "pets"] },
  { label: "Culture & Community",   slugs: ["us-holidays", "festivals"] },
  { label: "Emergency",             slugs: ["emergency"] },
];

/* ------------------------------------------------------------------ */
/*  Journey chips                                                      */
/* ------------------------------------------------------------------ */

interface Journey {
  label: string;
  slugs: string[];
  externalHref?: string; // for "Buying Home" → /rent-or-buy
}

const JOURNEYS: Journey[] = [
  { label: "Just landed",      slugs: ["newcomers", "documents", "banking", "housing"] },
  { label: "Student (F-1)",    slugs: ["visa-immigration", "documents", "banking", "school-enrollment"] },
  { label: "H-1B",             slugs: ["visa-immigration", "taxes", "housing", "money"] },
  { label: "H-4 Spouse",       slugs: ["visa-immigration", "documents", "driving"] },
  { label: "Parents Visiting", slugs: ["parents", "healthcare", "emergency"] },
  { label: "New Baby",         slugs: ["family", "healthcare", "school-enrollment"] },
  { label: "Buying Home",      slugs: ["housing"], externalHref: "/rent-or-buy" },
  { label: "Tax Time",         slugs: ["taxes", "nre-nro", "money"] },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const guideBySlug = new Map(ALL_GUIDES.map((g) => [g.slug, g]));

function guidesForSlugs(slugs: string[]): Guide[] {
  const seen = new Set<string>();
  const result: Guide[] = [];
  for (const s of slugs) {
    if (seen.has(s)) continue;
    seen.add(s);
    const g = guideBySlug.get(s);
    if (g) result.push(g);
  }
  return result;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function LifeHub() {
  const [search, setSearch] = useState("");
  const [activeJourney, setActiveJourney] = useState<string | null>(null);

  /* Determine which slugs are highlighted by the active journey */
  const journeySlugs = useMemo(() => {
    if (!activeJourney) return null;
    const j = JOURNEYS.find((j) => j.label === activeJourney);
    return j ? new Set(j.slugs) : null;
  }, [activeJourney]);

  /* Search filter */
  const searchLower = search.toLowerCase().trim();

  /* Build visible categories */
  const visibleCategories = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const guides = guidesForSlugs(cat.slugs).filter((g) => {
        if (searchLower) {
          return (
            g.title.toLowerCase().includes(searchLower) ||
            g.desc.toLowerCase().includes(searchLower) ||
            g.slug.toLowerCase().includes(searchLower)
          );
        }
        return true;
      });
      return { ...cat, guides };
    }).filter((cat) => cat.guides.length > 0);
  }, [searchLower]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Header */}
      <h1
        className="text-[34px] font-[700]"
        style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}
      >
        Make everyday life simpler.
      </h1>
      <p
        className="mt-2 max-w-xl text-[16px]"
        style={{ color: "var(--muted)" }}
      >
        Practical guides for settling in, managing documents and supporting
        family.
      </p>

      {/* Search */}
      <div className="mt-6">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            if (e.target.value) setActiveJourney(null);
          }}
          placeholder="Search guides: OCI renewal, OPT, parents insurance, FBAR..."
          className="w-full rounded-[14px] border px-4 py-3 text-[15px] outline-none transition-shadow focus:ring-2"
          style={{
            borderColor: "var(--line)",
            background: "var(--surface)",
            color: "var(--ink)",
            // @ts-expect-error CSS custom property
            "--tw-ring-color": "var(--tint)",
          }}
        />
      </div>

      {/* Journey chips */}
      <div
        className="mt-5 flex gap-2 overflow-x-auto pb-2"
        style={{ scrollbarWidth: "thin" }}
      >
        {JOURNEYS.map((j) => {
          const isActive = activeJourney === j.label;
          return (
            <button
              key={j.label}
              onClick={() => {
                if (j.externalHref && !isActive) {
                  /* still toggle highlight, user can click again to navigate */
                }
                setActiveJourney(isActive ? null : j.label);
                setSearch("");
              }}
              className="shrink-0 rounded-full px-4 py-[7px] text-[13px] font-[600] transition-all"
              style={{
                background: isActive ? "var(--primary)" : "var(--tint)",
                color: isActive ? "#fff" : "var(--ink)",
                letterSpacing: "-0.2px",
              }}
            >
              {j.label}
            </button>
          );
        })}
      </div>

      {/* External link hint for Buying Home */}
      {activeJourney === "Buying Home" && (
        <div
          className="mt-3 rounded-[12px] px-4 py-3 text-[14px]"
          style={{ background: "var(--tint)", color: "var(--ink)" }}
        >
          Looking to buy a home?{" "}
          <Link
            href="/rent-or-buy"
            className="font-[600] underline"
            style={{ color: "var(--primary)" }}
          >
            Use the Rent-or-Buy calculator →
          </Link>
        </div>
      )}

      {/* Category groups */}
      <div className="mt-8 space-y-10">
        {visibleCategories.map((cat) => (
          <section key={cat.label}>
            {/* Category heading */}
            <div className="mb-4 flex items-baseline gap-2">
              <h2
                className="text-[20px]"
                style={{
                  fontWeight: 650,
                  letterSpacing: "-1px",
                  color: "var(--ink)",
                }}
              >
                {cat.label}
              </h2>
              <span
                className="text-[13px]"
                style={{ color: "var(--muted)" }}
              >
                {cat.guides.length}
              </span>
            </div>

            {/* Cards */}
            <div className="grid gap-5 sm:grid-cols-2">
              {cat.guides.map((g) => {
                const dimmed =
                  journeySlugs !== null && !journeySlugs.has(g.slug);
                return (
                  <Link
                    key={g.href}
                    href={g.href}
                    className="group rounded-[20px] border p-6 transition-all hover:shadow-lg"
                    style={{
                      borderColor: "var(--line)",
                      background: "var(--surface)",
                      opacity: dimmed ? 0.35 : 1,
                      transition: "opacity 0.2s, box-shadow 0.2s",
                    }}
                  >
                    <span className="text-[32px]">{g.icon}</span>
                    <h3
                      className="mt-3 text-[22px] font-[650]"
                      style={{ letterSpacing: "-0.8px" }}
                    >
                      {g.title}
                    </h3>
                    <p
                      className="mt-2 text-[14px] leading-relaxed"
                      style={{ color: "var(--muted)" }}
                    >
                      {g.desc}
                    </p>
                    <span
                      className="mt-4 inline-block text-[13px] font-[600]"
                      style={{ color: "var(--primary)" }}
                    >
                      Explore →
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}

        {/* No results */}
        {visibleCategories.length === 0 && (
          <p className="py-10 text-center text-[15px]" style={{ color: "var(--muted)" }}>
            No guides match "{search}". Try a different term.
          </p>
        )}
      </div>
    </div>
  );
}
