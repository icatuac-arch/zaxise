"use client";

/**
 * Jayoti flame logo — colors inherit from CSS variables (--primary, --accent, --dark)
 * so they automatically match the active theme.
 */

interface Props {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  showTagline?: boolean;
  className?: string;
}

const SIZES = {
  sm: { flame: 28, wordmarkH: 20, taglineH: 10 },
  md: { flame: 36, wordmarkH: 26, taglineH: 12 },
  lg: { flame: 48, wordmarkH: 34, taglineH: 14 },
};

export default function JayotiLogo({
  size = "md",
  showWordmark = true,
  showTagline = false,
  className = "",
}: Props) {
  const s = SIZES[size];
  const flameW = Math.round(s.flame * (57.44 / 84));

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      {/* Flame symbol */}
      <svg
        viewBox="0 0 57.44 84"
        width={flameW}
        height={s.flame}
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          fill="var(--primary)"
          d="M30.05,2.00 L30.59,3.95 L30.98,6.14 L30.98,9.89 L30.67,11.84 L29.81,14.73 L28.17,18.17 L27.16,19.81 L25.44,22.16 L22.62,25.36 L18.72,29.19 L11.77,35.52 L8.17,39.42 L5.98,42.47 L4.34,45.36 L3.48,47.31 L2.39,51.14 L2.00,54.34 L2.00,56.38 L2.23,58.64 L2.86,61.45 L3.48,63.33 L4.66,65.98 L6.45,69.03 L8.80,72.00 L12.23,75.28 L13.95,76.61 L16.14,78.02 L14.50,75.67 L13.33,73.41 L12.31,70.20 L12.00,68.02 L12.00,65.05 L12.31,63.02 L13.17,60.12 L14.19,57.94 L15.36,56.06 L16.61,54.42 L19.73,51.22 L24.34,47.62 L30.05,43.88 L32.55,42.08 L35.28,39.73 L36.92,38.02 L38.48,36.06 L40.28,33.17 L41.38,30.67 L42.31,27.16 L42.62,24.50 L42.62,22.08 L42.47,20.36 L41.77,16.77 L40.28,12.70 L38.17,9.03 L36.14,6.53 L34.81,5.20 L32.78,3.56 L31.45,2.70 Z"
        />
        <path
          fill="var(--accent)"
          d="M45.12,21.06 L45.67,23.09 L46.22,26.30 L46.22,31.38 L45.91,33.41 L45.20,36.06 L44.27,38.41 L42.86,40.98 L41.61,42.78 L40.44,44.19 L37.78,46.77 L33.88,49.66 L26.53,54.27 L22.62,57.39 L20.91,59.11 L19.34,61.06 L18.41,62.55 L17.31,64.89 L16.84,66.38 L16.45,68.64 L16.45,71.45 L17.00,74.11 L18.09,76.77 L19.42,78.88 L20.36,80.05 L22.39,82.00 L23.09,80.36 L24.11,78.95 L25.75,77.39 L27.08,76.45 L29.42,75.20 L30.59,74.73 L35.05,73.33 L38.56,71.92 L41.61,70.36 L44.97,68.09 L47.39,65.91 L50.20,62.55 L52.08,59.50 L53.56,56.30 L54.27,54.27 L54.81,52.16 L55.20,49.97 L55.44,47.55 L55.44,44.89 L55.28,42.86 L54.58,38.80 L53.95,36.45 L52.39,32.23 L51.14,29.66 L48.33,25.05 L46.53,22.62 Z"
        />
      </svg>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className="font-[800] tracking-[-1.5px]"
            style={{ fontSize: s.wordmarkH, color: "var(--dark)" }}
          >
            Jayoti
          </span>
          {showTagline && (
            <span
              className="font-[500] tracking-[0.3px] mt-[2px]"
              style={{ fontSize: s.taglineH, color: "var(--muted)" }}
            >
              Life. Simplified.
            </span>
          )}
        </span>
      )}
    </span>
  );
}
