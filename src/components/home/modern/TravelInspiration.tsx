"use client";

import Link from "next/link";

const TRIPS = [
  {
    title: "Discover India",
    sub: "Flights, documents and family travel",
    href: "/travel/country/india",
    gradient: "linear-gradient(145deg, #f4dfcb 0%, #e7c5a0 100%)",
    artKind: 0,
  },
  {
    title: "Weekend escapes",
    sub: "National parks and short breaks",
    href: "/travel",
    gradient: "linear-gradient(145deg, #d8e9e5 0%, #b7d2d0 100%)",
    artKind: 1,
  },
  {
    title: "Around the world",
    sub: "Destinations, food and itineraries",
    href: "/travel/destinations",
    gradient: "linear-gradient(145deg, #e5d8f0 0%, #d4c0e8 100%)",
    artKind: 2,
  },
];

export default function TravelInspiration() {
  return (
    <div className="grid gap-[18px] lg:grid-cols-[1.4fr_1fr_1fr]">
      {TRIPS.map((t) => (
        <Link
          key={t.title}
          href={t.href}
          className="group block overflow-hidden rounded-[18px]"
          style={{ background: "var(--surface)" }}
        >
          <div
            className="flex h-[clamp(160px,20vw,235px)] items-end p-4"
            style={{ background: t.gradient }}
          >
            {/* Decorative SVG art */}
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 500 180"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
              style={{ position: "relative", opacity: 0 }}
            />
          </div>
          <div className="p-3 pb-4">
            <strong className="block text-[clamp(17px,2vw,21px)] font-[650]" style={{ letterSpacing: "-0.5px" }}>
              {t.title}
            </strong>
            <p className="text-[12px] mt-0.5" style={{ color: "var(--muted)" }}>{t.sub}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
