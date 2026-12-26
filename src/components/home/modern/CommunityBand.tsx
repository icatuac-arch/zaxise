"use client";

import Link from "next/link";
import { useMetro } from "@/lib/MetroContext";

const COMMUNITY_LINKS = [
  { label: "Classifieds", icon: "📰", href: "/classifieds", desc: "Buy, sell and find services" },
  { label: "Temples", icon: "🛕", href: "/near-me/temples", desc: "Hindu temples and spiritual centers" },
  { label: "Associations", icon: "🤝", href: "/near-me/associations", desc: "Indian cultural organizations" },
  { label: "Classes", icon: "🎵", href: "/near-me/classes", desc: "Music, dance and language" },
  { label: "Groceries", icon: "🛒", href: "/near-me/groceries", desc: "Indian grocery stores nearby" },
  { label: "Veg Food", icon: "🥗", href: "/near-me/veg-food", desc: "Vegetarian restaurants and cafes" },
  { label: "Professionals", icon: "👔", href: "/near-me/professionals", desc: "Lawyers, CPAs and doctors" },
  { label: "Local Directory", icon: "📍", href: "/near-me", desc: "All local services at a glance" },
];

export default function CommunityBand() {
  const { metro, metroLabel } = useMetro();

  /* If a metro is selected, link classifieds to the metro-specific page */
  const links = COMMUNITY_LINKS.map((l) => {
    if (l.href === "/classifieds" && metro) {
      return { ...l, href: `/classifieds/${metro}` };
    }
    return l;
  });

  return (
    <div>
      {metro && (
        <p
          className="text-[13px] mb-3 font-[500]"
          style={{ color: "var(--muted)" }}
        >
          Showing community resources near{" "}
          <strong style={{ color: "var(--ink)" }}>{metroLabel}</strong>
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[12px]">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="group flex items-start gap-3 px-4 py-3.5 transition-colors duration-150"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--line)",
              borderRadius: 14,
            }}
          >
            <span className="text-[22px] shrink-0 mt-0.5" aria-hidden="true">
              {l.icon}
            </span>
            <div>
              <strong
                className="block text-[15px] group-hover:underline"
                style={{ fontWeight: 650, letterSpacing: "-0.5px", color: "var(--ink)" }}
              >
                {l.label}
              </strong>
              <p
                className="text-[12px] mt-0.5 leading-snug"
                style={{ color: "var(--muted)" }}
              >
                {l.desc}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
