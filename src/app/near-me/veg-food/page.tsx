import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Vegetarian & Jain Food Guide | Near Me | Jayoti",
  description:
    "A practical guide to finding vegetarian and Jain food in America — grocery stores, restaurant tips, terminology, and useful apps.",
};

const QUICK_TIPS = [
  "\"Vegetarian\" in the US often includes eggs. Always confirm.",
  "\"Vegan\" means no animal products at all (closest to Jain for no dairy).",
  "Ask about cross-contamination and shared fryers.",
  "Indian restaurants are your safest bet for familiar food.",
];

const GROCERY_SOURCES = [
  {
    name: "Patel Brothers",
    note: "Nationwide chain, largest Indian grocery in the US",
  },
  {
    name: "India Bazaar / Apna Bazaar",
    note: "Popular regional chains",
  },
  {
    name: "Subzi Mandi",
    note: "Fresh vegetables and Indian staples",
  },
  {
    name: "Local Indian grocery stores",
    note: 'Search "Indian grocery near me"',
  },
  {
    name: "Amazon / Walmart",
    note: "Good for basics — dal, rice, spices",
  },
];

const RESTAURANT_TIPS = [
  {
    cuisine: "Indian restaurants",
    tip: "Most have extensive veg menu",
  },
  {
    cuisine: "Thai / Chinese",
    tip: "Ask for 'no fish sauce', 'no oyster sauce'",
  },
  {
    cuisine: "Mexican",
    tip: "Bean burritos, cheese quesadillas (ask about lard)",
  },
  {
    cuisine: "Italian",
    tip: "Pasta, pizza (confirm no meat in sauce)",
  },
  {
    cuisine: "Japanese",
    tip: "Vegetable tempura, edamame, avocado rolls",
  },
];

const JAIN_GUIDANCE = [
  "No root vegetables (onion, garlic, potato, carrot) in strict Jain diet.",
  'Mention "no onion no garlic" when ordering.',
  "Many South Indian restaurants accommodate Jain restrictions.",
  'Look for a "Jain" option on Indian restaurant menus.',
];

const APPS = [
  {
    name: "HappyCow",
    desc: "Find veg restaurants worldwide",
  },
  {
    name: "Yelp",
    desc: "Filter by 'vegetarian friendly'",
  },
  {
    name: "Google Maps",
    desc: "Search 'Jain food' or 'vegetarian Indian'",
  },
];

const TERMINOLOGY = [
  { term: "Vegan", meaning: "No animal products" },
  { term: "Vegetarian", meaning: "No meat but may include dairy/eggs" },
  { term: "Plant-based", meaning: "Usually vegan" },
  { term: "Gluten-free", meaning: "No wheat (not the same as veg)" },
  { term: "Organic", meaning: "Farming method, not related to veg" },
];

export default function VegFoodGuidePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Back link */}
      <Link
        href="/near-me"
        className="inline-block text-[13px] font-[600] mb-6"
        style={{ color: "var(--primary)" }}
      >
        ← Near Me
      </Link>

      {/* Header */}
      <h1
        className="text-[34px] font-[700]"
        style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}
      >
        Finding vegetarian &amp; Jain food in America
      </h1>
      <p
        className="mt-2 max-w-xl text-[16px]"
        style={{ color: "var(--muted)" }}
      >
        A practical guide to grocery stores, restaurants, terminology, and apps
        for vegetarian and Jain families.
      </p>

      {/* Quick tips */}
      <div
        className="mt-8 rounded-[18px] p-6"
        style={{ background: "var(--tint)" }}
      >
        <h2
          className="text-[22px] font-[650] mb-3"
          style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}
        >
          Quick tips
        </h2>
        <ul className="space-y-2">
          {QUICK_TIPS.map((tip, i) => (
            <li
              key={i}
              className="text-[14px] flex items-start gap-2"
              style={{ color: "var(--ink)" }}
            >
              <span style={{ color: "var(--primary)" }}>•</span>
              {tip}
            </li>
          ))}
        </ul>
      </div>

      {/* Indian groceries */}
      <h2
        className="mt-10 text-[22px] font-[650]"
        style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}
      >
        Where to find Indian groceries
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GROCERY_SOURCES.map((g) => (
          <div
            key={g.name}
            className="rounded-[18px] border p-5"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <h3 className="text-[17px] font-[650]" style={{ color: "var(--ink)" }}>
              {g.name}
            </h3>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>
              {g.note}
            </p>
          </div>
        ))}
      </div>

      {/* Restaurant tips */}
      <h2
        className="mt-10 text-[22px] font-[650]"
        style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}
      >
        Restaurant tips by cuisine
      </h2>
      <div className="mt-4 space-y-3">
        {RESTAURANT_TIPS.map((r) => (
          <div
            key={r.cuisine}
            className="rounded-[18px] border p-5 flex flex-col sm:flex-row sm:items-center sm:gap-4"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <span
              className="text-[15px] font-[650] shrink-0"
              style={{ color: "var(--ink)" }}
            >
              {r.cuisine}
            </span>
            <span
              className="text-[14px] mt-1 sm:mt-0"
              style={{ color: "var(--muted)" }}
            >
              {r.tip}
            </span>
          </div>
        ))}
      </div>

      {/* Jain-specific guidance */}
      <div
        className="mt-10 rounded-[18px] p-6 border"
        style={{ borderColor: "var(--line)", background: "var(--surface)" }}
      >
        <h2
          className="text-[22px] font-[650] mb-3"
          style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}
        >
          Jain-specific guidance
        </h2>
        <ul className="space-y-2">
          {JAIN_GUIDANCE.map((item, i) => (
            <li
              key={i}
              className="text-[14px] flex items-start gap-2"
              style={{ color: "var(--ink)" }}
            >
              <span style={{ color: "var(--primary)" }}>•</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Useful apps & websites */}
      <h2
        className="mt-10 text-[22px] font-[650]"
        style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}
      >
        Useful apps &amp; websites
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {APPS.map((app) => (
          <div
            key={app.name}
            className="rounded-[18px] border p-5"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <h3 className="text-[17px] font-[650]" style={{ color: "var(--ink)" }}>
              {app.name}
            </h3>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>
              {app.desc}
            </p>
          </div>
        ))}
      </div>

      {/* US terminology */}
      <div
        className="mt-10 rounded-[18px] p-6"
        style={{ background: "var(--tint)" }}
      >
        <h2
          className="text-[22px] font-[650] mb-3"
          style={{ letterSpacing: "-0.8px", color: "var(--ink)" }}
        >
          Common US terminology
        </h2>
        <div className="space-y-2">
          {TERMINOLOGY.map((t) => (
            <div key={t.term} className="flex items-start gap-2 text-[14px]">
              <span className="font-[650] shrink-0" style={{ color: "var(--ink)" }}>
                {t.term}
              </span>
              <span style={{ color: "var(--muted)" }}>— {t.meaning}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <p
        className="mt-8 text-[12px] text-center"
        style={{ color: "var(--muted)" }}
      >
        Dietary information provided here is general guidance. Always confirm
        ingredients and preparation methods directly with the restaurant or store.
      </p>
    </div>
  );
}
