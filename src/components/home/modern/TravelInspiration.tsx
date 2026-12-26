"use client";

import Link from "next/link";

const DESTINATIONS = [
  {
    name: "Bali",
    country: "Indonesia",
    tagline: "Temples, rice terraces & tropical bliss",
    href: "/travel/country/indonesia",
    gradient: "linear-gradient(145deg, #1a8a6e 0%, #0d5e4a 100%)",
    emoji: "🌴",
  },
  {
    name: "Dubai",
    country: "UAE",
    tagline: "Dazzling skyline meets desert luxury",
    href: "/travel/country/united-arab-emirates",
    gradient: "linear-gradient(145deg, #c8963e 0%, #8a6420 100%)",
    emoji: "🏙️",
  },
  {
    name: "Singapore",
    country: "Singapore",
    tagline: "Garden city with world-class food",
    href: "/travel/country/singapore",
    gradient: "linear-gradient(145deg, #e44d6e 0%, #b02a4a 100%)",
    emoji: "🦁",
  },
  {
    name: "Thailand",
    country: "Thailand",
    tagline: "The land of smiles and street food",
    href: "/travel/country/thailand",
    gradient: "linear-gradient(145deg, #e8a832 0%, #c47d14 100%)",
    emoji: "🙏",
  },
  {
    name: "Japan",
    country: "Japan",
    tagline: "Where tradition meets tomorrow",
    href: "/travel/country/japan",
    gradient: "linear-gradient(145deg, #d64f7e 0%, #a82858 100%)",
    emoji: "🗾",
  },
  {
    name: "Europe",
    country: "Multi-country",
    tagline: "History, art and endless discovery",
    href: "/travel/destinations",
    gradient: "linear-gradient(145deg, #4a6fa5 0%, #2e4a74 100%)",
    emoji: "🏰",
  },
];

export default function TravelInspiration() {
  return (
    <div className="grid gap-[14px] sm:grid-cols-2 lg:grid-cols-3">
      {DESTINATIONS.map((d) => (
        <Link
          key={d.name}
          href={d.href}
          className="group block overflow-hidden transition-shadow duration-200 hover:shadow-lg"
          style={{
            background: "var(--surface)",
            borderRadius: 14,
            border: "1px solid var(--line)",
          }}
        >
          {/* Gradient hero area */}
          <div
            className="relative flex items-end p-4"
            style={{
              background: d.gradient,
              height: "clamp(120px, 16vw, 170px)",
            }}
          >
            <span
              className="absolute top-3 right-3 text-[28px] opacity-80 group-hover:scale-110 transition-transform duration-200"
              aria-hidden="true"
            >
              {d.emoji}
            </span>
            <span
              className="text-[11px] font-[600] uppercase tracking-wider px-2 py-0.5"
              style={{
                background: "rgba(255,255,255,0.2)",
                color: "#fff",
                borderRadius: 6,
                backdropFilter: "blur(4px)",
              }}
            >
              {d.country}
            </span>
          </div>

          {/* Text area */}
          <div className="p-3.5 pb-4">
            <strong
              className="block text-[clamp(17px,2vw,20px)]"
              style={{ fontWeight: 650, letterSpacing: "-1px" }}
            >
              {d.name}
            </strong>
            <p
              className="text-[13px] mt-0.5 leading-snug"
              style={{ color: "var(--muted)" }}
            >
              {d.tagline}
            </p>
            <span
              className="inline-block mt-2.5 text-[12px] font-[600] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              style={{ color: "var(--primary)" }}
            >
              Explore destination →
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
