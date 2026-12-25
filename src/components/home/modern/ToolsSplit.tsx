"use client";

import Link from "next/link";

const MEDIA_TOOLS = [
  { icon: "▤", label: "Merge PDF", href: "/tools/pdf-merge" },
  { icon: "✂", label: "Split PDF", href: "/tools/pdf-split" },
  { icon: "◈", label: "Image tools", href: "/tools/image-convert" },
];

const CALCS = [
  { icon: "%", label: "Tip", href: "/calc/tip" },
  { icon: "⌂", label: "Mortgage", href: "/calc/home-loan" },
  { icon: "↔", label: "Length", href: "/calc/length" },
];

export default function ToolsSplit() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* MyMediaToolbox */}
      <section className="rounded-[22px] p-[26px]" style={{ background: "var(--tint)" }}>
        <h2 className="text-[20px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>MyMediaToolbox</h2>
        <div className="grid grid-cols-3 gap-2">
          {MEDIA_TOOLS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="flex flex-col items-start rounded-[12px] p-4 text-[14px] font-[700]"
              style={{ background: "var(--surface)" }}
            >
              <span className="mb-1 text-[22px]" style={{ color: "var(--primary)" }}>{t.icon}</span>
              {t.label}
            </Link>
          ))}
        </div>
        <p className="mt-3">
          <a href="https://mymediatoolbox.com/" target="_blank" rel="noopener noreferrer" className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
            Open media toolbox ↗
          </a>
          {" · "}
          <Link href="/social" className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
            SocialMarketly
          </Link>
        </p>
      </section>

      {/* OmniCalKit */}
      <section className="rounded-[22px] p-[26px]" style={{ background: "var(--tint)" }}>
        <h2 className="text-[20px] font-[650] mb-1" style={{ letterSpacing: "-0.8px" }}>OmniCalKit</h2>
        <p className="text-[14px] mb-4" style={{ color: "var(--muted)" }}>Calculators for everyday life.</p>
        <div className="grid grid-cols-3 gap-2">
          {CALCS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="flex flex-col items-start rounded-[12px] p-4 text-[14px] font-[700]"
              style={{ background: "var(--surface)" }}
            >
              <span className="mb-1 text-[22px]" style={{ color: "var(--primary)" }}>{t.icon}</span>
              {t.label}
            </Link>
          ))}
        </div>
        <p className="mt-3">
          <a href="https://omnicalkit.com/" target="_blank" rel="noopener noreferrer" className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
            All calculators ↗
          </a>
        </p>
      </section>
    </div>
  );
}
