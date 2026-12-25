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

const ESSENTIALS = [
  { label: "World clocks", href: "/tools/world-clock" },
  { label: "Time conversion", href: "/calc/time-converter" },
  { label: "Merge PDFs", href: "/tools/pdf-merge" },
  { label: "Tip calculator", href: "/calc/tip" },
  { label: "Unit conversion", href: "/calc/length" },
  { label: "BMI calculator", href: "/calc/bmi" },
  { label: "JSON formatter", href: "/tools/json-formatter" },
  { label: "Color picker", href: "/tools/color-picker" },
  { label: "Age calculator", href: "/calc/age" },
  { label: "Rent vs. Buy", href: "/rent-or-buy" },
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

      {/* Everyday Essentials */}
      <section className="lg:col-span-2 rounded-[22px] p-[26px]" style={{ background: "var(--tint)" }}>
        <h2 className="text-[20px] font-[650] mb-3" style={{ letterSpacing: "-0.8px" }}>Everyday essentials</h2>
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          {ESSENTIALS.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className="border-b py-2 text-[14px] font-[500] transition-colors"
              style={{ borderColor: "var(--line)" }}
            >
              {e.label}
            </Link>
          ))}
          <Link href="/tools-savings" className="py-2 text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
            All tools & calculators →
          </Link>
        </div>
      </section>
    </div>
  );
}
