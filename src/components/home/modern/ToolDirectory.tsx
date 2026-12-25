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

export default function ToolDirectory() {
  return (
    <div className="mt-10">
      <h2
        className="text-[20px] font-[650] mb-3"
        style={{ letterSpacing: "-0.8px", borderTop: "2px solid var(--primary)", paddingTop: 10 }}
      >
        Complete utility directory · {UTILITY_SLUGS.length} tools
      </h2>
      <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {UTILITY_SLUGS.map((slug) => (
          <Link
            key={slug}
            href={`/tools/${slug}`}
            className="border-b py-1.5 text-[13px] transition-colors"
            style={{ borderColor: "var(--line)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--primary)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "")}
          >
            {label(slug)}
          </Link>
        ))}
      </div>

      <h2
        className="mt-6 text-[20px] font-[650] mb-3"
        style={{ letterSpacing: "-0.8px", borderTop: "2px solid var(--primary)", paddingTop: 10 }}
      >
        Complete calculator directory · {CALC_SLUGS.length} calculators
      </h2>
      <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {CALC_SLUGS.map((slug) => (
          <Link
            key={slug}
            href={`/calc/${slug}`}
            className="border-b py-1.5 text-[13px] transition-colors"
            style={{ borderColor: "var(--line)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--primary)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "")}
          >
            {label(slug)}
          </Link>
        ))}
      </div>
    </div>
  );
}
