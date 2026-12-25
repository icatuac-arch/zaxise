"use client";

import Link from "next/link";
const UTILITY_SLUGS = [
  "pdf-merge", "pdf-split", "pdf-compress", "pdf-rotate", "pdf-reorder", "pdf-to-image",
  "pdf-to-text", "pdf-watermark", "image-to-pdf", "image-compress", "image-resize", "image-crop",
  "image-convert", "image-watermark", "image-collage", "remove-bg", "passport-photo", "svg-to-png",
  "screenshot-mockup", "json-formatter", "base64", "csv-json", "diff-checker", "regex-tester",
  "cron-builder", "url-encode", "uuid-generator", "color-picker", "css-gradient", "box-shadow",
  "favicon", "case-converter", "text-counter", "find-replace", "lorem-ipsum", "slug-generator",
  "password-gen", "markdown-preview", "html-to-markdown", "text-diff", "world-clock", "pomodoro",
  "stopwatch", "qr-generator", "checklist", "notes", "aspect-ratio",
];

const CALC_SLUGS = [
  "length", "weight", "volume", "temperature", "speed", "area", "loan", "home-loan",
  "compound-interest", "tip", "salary", "discount", "roi", "bmi", "calorie", "body-fat",
  "heart-rate", "water-intake", "percentage", "fraction", "scientific", "prime", "gcd-lcm",
  "pressure", "energy", "force", "data-storage", "number-base", "color", "age", "cooking",
  "recipe-scaler", "fuel", "shoe-size", "paper-size", "time-converter",
];

function label(slug: string) {
  return slug
    .split("-")
    .map((w) =>
      ["pdf", "json", "bmi", "roi", "qr", "css", "svg", "url", "uuid", "gcd", "lcm", "html"].includes(w)
        ? w.toUpperCase()
        : w.charAt(0).toUpperCase() + w.slice(1)
    )
    .join(" ");
}

export default function ToolsSavingsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Useful tools. Smarter choices.
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Everyday calculators, practical utilities and carefully sourced deals.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/tools" className="rounded-full px-5 py-2.5 text-[13px] font-[650] text-white" style={{ background: "var(--primary)" }}>
          Browse tools
        </Link>
        <Link href="/calc" className="rounded-full border px-5 py-2.5 text-[13px] font-[650]" style={{ borderColor: "var(--line)" }}>
          Browse calculators
        </Link>
        <Link href="/deals" className="rounded-full border px-5 py-2.5 text-[13px] font-[650]" style={{ borderColor: "var(--line)" }}>
          Explore deals
        </Link>
      </div>

      {/* Quick access tiles */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { icon: "▤", title: "PDF Tools", desc: "Merge, split, compress, watermark and convert", href: "/tools/pdf-merge" },
          { icon: "🖼️", title: "Image Tools", desc: "Resize, compress, crop, convert and remove backgrounds", href: "/tools/image-resize" },
          { icon: "⌨️", title: "Developer Tools", desc: "JSON, Base64, regex, cron, diff and more", href: "/tools/json-formatter" },
          { icon: "💰", title: "Finance Calculators", desc: "Loans, mortgage, compound interest, ROI", href: "/calc/finance" },
          { icon: "❤️", title: "Health Calculators", desc: "BMI, calories, body fat, heart rate zones", href: "/calc/health" },
          { icon: "🏷️", title: "Deals & Savings", desc: "Curated technology deals and community offers", href: "/deals" },
        ].map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="flex items-start gap-3 rounded-[16px] border p-5 transition-all hover:shadow-md"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <span className="text-[24px]">{t.icon}</span>
            <div>
              <h3 className="text-[16px] font-[650]">{t.title}</h3>
              <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{t.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Full utility directory */}
      <h2 className="mt-12 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px", borderTop: "2px solid var(--primary)", paddingTop: 12 }}>
        Complete utility directory · {UTILITY_SLUGS.length} tools
      </h2>
      <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {UTILITY_SLUGS.map((slug) => (
          <Link
            key={slug}
            href={`/tools/${slug}`}
            className="border-b py-1.5 text-[13px] font-[500] transition-colors"
            style={{ borderColor: "var(--line)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--primary)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "")}
          >
            {label(slug)}
          </Link>
        ))}
      </div>

      {/* Full calculator directory */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px", borderTop: "2px solid var(--primary)", paddingTop: 12 }}>
        Complete calculator directory · {CALC_SLUGS.length} calculators
      </h2>
      <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {CALC_SLUGS.map((slug) => (
          <Link
            key={slug}
            href={`/calc/${slug}`}
            className="border-b py-1.5 text-[13px] font-[500] transition-colors"
            style={{ borderColor: "var(--line)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--primary)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "")}
          >
            {label(slug)}
          </Link>
        ))}
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        All tools run entirely in your browser. No files are uploaded to any server unless explicitly stated.
      </p>
    </div>
  );
}
