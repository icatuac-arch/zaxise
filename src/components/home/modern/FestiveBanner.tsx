"use client";

import { useState, useEffect, useMemo } from "react";

interface Festival {
  name: string;
  dateStart: string; // MM-DD
  dateEnd: string;   // MM-DD
  emoji: string;
  greeting: string;
  gradient: string;
  textColor?: string;
  /** Visual theme key for CSS decorations */
  theme?: FestiveTheme;
}

type FestiveTheme =
  | "christmas"
  | "diwali"
  | "holi"
  | "tricolor"
  | "ganesh"
  | "navratri"
  | "thanksgiving"
  | "sankranti"
  | "halloween"
  | "valentine"
  | "generic";

const FESTIVALS: Festival[] = [
  // ── Indian Festivals (2027 dates, adjust yearly for lunar calendar) ──
  { name: "New Year", dateStart: "01-01", dateEnd: "01-02", emoji: "🎆", greeting: "Happy New Year! नव वर्ष की शुभकामनाएँ", gradient: "linear-gradient(90deg, #1a1a2e, #16213e, #0f3460, #e94560)", textColor: "#fff", theme: "christmas" },
  { name: "Makar Sankranti", dateStart: "01-14", dateEnd: "01-15", emoji: "🪁", greeting: "Happy Sankranti! तिल गुड़ घ्या, गोड गोड बोला", gradient: "linear-gradient(90deg, #87CEEB, #FFD700, #FF8C00)", textColor: "#1a1a1a", theme: "sankranti" },
  { name: "Republic Day", dateStart: "01-26", dateEnd: "01-26", emoji: "🇮🇳", greeting: "Happy Republic Day! गणतंत्र दिवस की शुभकामनाएँ", gradient: "linear-gradient(90deg, #FF9933, #FFFFFF, #138808)", textColor: "#1a1a1a", theme: "tricolor" },
  { name: "Maha Shivaratri", dateStart: "02-26", dateEnd: "02-26", emoji: "🔱", greeting: "Har Har Mahadev! महाशिवरात्रि की शुभकामनाएँ", gradient: "linear-gradient(90deg, #1B1464, #3D1F8E, #6C3ECE)", textColor: "#fff", theme: "generic" },
  { name: "Shivaji Jayanti", dateStart: "02-19", dateEnd: "02-19", emoji: "🚩", greeting: "छत्रपती शिवाजी महाराज की जय!", gradient: "linear-gradient(90deg, #FF6600, #FF9933, #FFD700)", textColor: "#1a1a1a", theme: "ganesh" },
  { name: "Holi", dateStart: "03-14", dateEnd: "03-15", emoji: "🎨", greeting: "Happy Holi! होली की शुभकामनाएँ", gradient: "linear-gradient(90deg, #FF1744, #FF9100, #FFEA00, #00E676, #2979FF, #D500F9)", textColor: "#fff", theme: "holi" },
  { name: "Gudi Padwa / Ugadi", dateStart: "03-30", dateEnd: "03-30", emoji: "🏮", greeting: "गुढी पाडव्याच्या शुभेच्छा! Happy Ugadi!", gradient: "linear-gradient(90deg, #FF9933, #FFD700, #FF6600)", textColor: "#1a1a1a", theme: "ganesh" },
  { name: "Ram Navami", dateStart: "04-06", dateEnd: "04-06", emoji: "🏹", greeting: "जय श्री राम! Happy Ram Navami", gradient: "linear-gradient(90deg, #FF9933, #FFD700, #FF9933)", textColor: "#1a1a1a", theme: "generic" },
  { name: "Baisakhi", dateStart: "04-13", dateEnd: "04-13", emoji: "🌾", greeting: "Happy Baisakhi! ਬੈਸਾਖੀ ਦੀਆਂ ਮੁਬਾਰਕਾਂ", gradient: "linear-gradient(90deg, #FFD700, #FFA500, #FF8C00)", textColor: "#1a1a1a", theme: "sankranti" },
  { name: "Buddha Purnima", dateStart: "05-12", dateEnd: "05-12", emoji: "🪷", greeting: "Happy Buddha Purnima! बुद्ध पूर्णिमा", gradient: "linear-gradient(90deg, #E8D5B7, #F5E6CC, #FFFFFF)", textColor: "#5D4E37", theme: "generic" },
  { name: "Rath Yatra", dateStart: "06-27", dateEnd: "06-27", emoji: "🛕", greeting: "Happy Rath Yatra! ରଥଯାତ୍ରା", gradient: "linear-gradient(90deg, #FFD700, #FF6600, #CC0000)", textColor: "#fff", theme: "generic" },
  { name: "Raksha Bandhan", dateStart: "08-09", dateEnd: "08-09", emoji: "🧵", greeting: "Happy Raksha Bandhan! रक्षाबंधनाच्या शुभेच्छा", gradient: "linear-gradient(90deg, #FF69B4, #FFD700, #FF1493)", textColor: "#fff", theme: "generic" },
  { name: "Independence Day", dateStart: "08-15", dateEnd: "08-15", emoji: "🇮🇳", greeting: "Happy Independence Day! स्वातंत्र्य दिनाच्या शुभेच्छा", gradient: "linear-gradient(90deg, #FF9933, #FFFFFF, #138808)", textColor: "#1a1a1a", theme: "tricolor" },
  { name: "Janmashtami", dateStart: "08-16", dateEnd: "08-16", emoji: "🦚", greeting: "Happy Janmashtami! जन्माष्टमी की शुभकामनाएँ", gradient: "linear-gradient(90deg, #1565C0, #FFD700, #1565C0)", textColor: "#fff", theme: "generic" },
  { name: "Ganesh Chaturthi", dateStart: "08-27", dateEnd: "09-06", emoji: "🐘", greeting: "गणपती बाप्पा मोरया! Happy Ganesh Chaturthi", gradient: "linear-gradient(90deg, #FF4500, #FF6347, #FFD700)", textColor: "#fff", theme: "ganesh" },
  { name: "Onam", dateStart: "09-05", dateEnd: "09-05", emoji: "🌼", greeting: "Happy Onam! ഓണാശംസകൾ", gradient: "linear-gradient(90deg, #FFD700, #FF8C00, #228B22)", textColor: "#1a1a1a", theme: "generic" },
  { name: "Navratri", dateStart: "09-22", dateEnd: "10-01", emoji: "💃", greeting: "Happy Navratri! नवरात्री की शुभकामनाएँ", gradient: "linear-gradient(90deg, #FF1744, #FF9100, #FFEA00, #00E676, #2979FF, #D500F9, #FF1744, #FF9100, #FFEA00)", textColor: "#fff", theme: "navratri" },
  { name: "Durga Puja", dateStart: "09-28", dateEnd: "10-02", emoji: "🙏", greeting: "শুভ দুর্গাপূজা! Happy Durga Puja", gradient: "linear-gradient(90deg, #DC143C, #FFD700, #DC143C)", textColor: "#fff", theme: "navratri" },
  { name: "Dussehra", dateStart: "10-02", dateEnd: "10-02", emoji: "🏹", greeting: "Happy Dussehra! विजयादशमी की शुभकामनाएँ", gradient: "linear-gradient(90deg, #FF6600, #FFD700, #FF3300)", textColor: "#fff", theme: "navratri" },
  { name: "Diwali", dateStart: "10-20", dateEnd: "10-24", emoji: "🪔", greeting: "Happy Diwali! शुभ दीपावली 🪔✨", gradient: "linear-gradient(90deg, #FF9933, #FFD700, #FF6600, #FFD700, #FF9933)", textColor: "#1a1a1a", theme: "diwali" },
  { name: "Guru Nanak Jayanti", dateStart: "11-05", dateEnd: "11-05", emoji: "🙏", greeting: "Happy Guru Nanak Jayanti! ਗੁਰੂ ਨਾਨਕ ਜਯੰਤੀ", gradient: "linear-gradient(90deg, #FFD700, #FFA500, #FFFFFF)", textColor: "#1a1a1a", theme: "generic" },
  { name: "Christmas", dateStart: "12-24", dateEnd: "12-25", emoji: "🎄", greeting: "Merry Christmas! 🎄🎅", gradient: "linear-gradient(90deg, #c41e3a, #2d5a27, #c41e3a, #2d5a27)", textColor: "#fff", theme: "christmas" },
  { name: "New Year Countdown", dateStart: "12-26", dateEnd: "12-30", emoji: "🎉", greeting: "New Year is almost here! 🥂✨", gradient: "linear-gradient(90deg, #1a1a2e, #16213e, #0f3460, #e94560)", textColor: "#fff", theme: "christmas" },
  { name: "New Year's Eve", dateStart: "12-31", dateEnd: "12-31", emoji: "🎊", greeting: "Happy New Year's Eve! 🥂🎆", gradient: "linear-gradient(90deg, #1a1a2e, #FFD700, #1a1a2e)", textColor: "#FFD700", theme: "christmas" },

  // ── US Holidays ──
  { name: "Valentine's Day", dateStart: "02-14", dateEnd: "02-14", emoji: "❤️", greeting: "Happy Valentine's Day!", gradient: "linear-gradient(90deg, #FF1744, #FF4081, #FF80AB)", textColor: "#fff", theme: "valentine" },
  { name: "Memorial Day", dateStart: "05-26", dateEnd: "05-26", emoji: "🇺🇸", greeting: "Honoring those who served 🇺🇸", gradient: "linear-gradient(90deg, #002868, #BF0A30, #002868)", textColor: "#fff", theme: "tricolor" },
  { name: "US Independence Day", dateStart: "07-04", dateEnd: "07-04", emoji: "🇺🇸", greeting: "Happy 4th of July! 🇺🇸🎆", gradient: "linear-gradient(90deg, #BF0A30, #FFFFFF, #002868)", textColor: "#002868", theme: "tricolor" },
  { name: "Halloween", dateStart: "10-31", dateEnd: "10-31", emoji: "🎃", greeting: "Happy Halloween! 🎃👻", gradient: "linear-gradient(90deg, #FF6600, #1a1a1a, #FF6600)", textColor: "#FF6600", theme: "halloween" },
  { name: "Thanksgiving", dateStart: "11-27", dateEnd: "11-27", emoji: "🦃", greeting: "Happy Thanksgiving! 🦃🍂", gradient: "linear-gradient(90deg, #8B4513, #D2691E, #FFD700, #D2691E, #8B4513)", textColor: "#fff", theme: "thanksgiving" },
];

/* ═══════════════════════════════════════════════════════════════════════
   Decoration configs per theme
   Each returns: floating emoji chars, accent glow color, border style
   ═══════════════════════════════════════════════════════════════════════ */

interface DecorationConfig {
  /** Floating emoji characters scattered across the banner */
  particles: string[];
  /** CSS box-shadow glow color */
  glowColor: string;
  /** Optional animated border (top or bottom) */
  borderStyle?: string;
  /** Extra class for the banner container */
  extraClass?: string;
}

function getDecoration(theme: FestiveTheme): DecorationConfig {
  switch (theme) {
    case "christmas":
      return {
        particles: ["❄", "✦", "❄", "✧", "❄", "✦"],
        glowColor: "rgba(255, 255, 255, 0.15)",
        borderStyle: "2px solid rgba(255,255,255,0.2)",
      };
    case "diwali":
      return {
        particles: ["✨", "🪔", "✨", "🪔", "✨", "🪔"],
        glowColor: "rgba(255, 215, 0, 0.3)",
        borderStyle: "2px solid rgba(255,215,0,0.4)",
      };
    case "holi":
      return {
        particles: ["●", "●", "●", "●", "●", "●"],
        glowColor: "rgba(255, 255, 255, 0.1)",
      };
    case "tricolor":
      return {
        particles: ["✦", "✧", "✦", "✧", "✦", "✧"],
        glowColor: "rgba(255,153,51,0.15)",
        borderStyle: "3px solid transparent",
      };
    case "ganesh":
      return {
        particles: ["✦", "🌸", "✦", "🌸", "✦", "🌸"],
        glowColor: "rgba(255, 140, 0, 0.2)",
        borderStyle: "2px solid rgba(255,165,0,0.3)",
      };
    case "navratri":
      return {
        particles: ["✦", "🔔", "✦", "🔔", "✦", "🔔"],
        glowColor: "rgba(220, 20, 60, 0.2)",
        borderStyle: "2px solid rgba(255,215,0,0.3)",
      };
    case "thanksgiving":
      return {
        particles: ["🍂", "🍁", "🍂", "🍁", "🍂", "🍁"],
        glowColor: "rgba(210, 105, 30, 0.2)",
      };
    case "sankranti":
      return {
        particles: ["☀", "✦", "☀", "✦", "☀", "✦"],
        glowColor: "rgba(255, 215, 0, 0.25)",
        borderStyle: "2px solid rgba(255,215,0,0.3)",
      };
    case "halloween":
      return {
        particles: ["🕸", "✦", "🕸", "✦", "🕸", "✦"],
        glowColor: "rgba(255, 102, 0, 0.25)",
      };
    case "valentine":
      return {
        particles: ["♥", "✦", "♥", "✦", "♥", "✦"],
        glowColor: "rgba(255, 23, 68, 0.2)",
      };
    default:
      return {
        particles: ["✦", "✧", "✦", "✧", "✦", "✧"],
        glowColor: "rgba(255,255,255,0.1)",
      };
  }
}

/* ═══════════════════════════════════════════════════════════════════════
   Particle positions — fixed offsets so they don't re-randomize
   ═══════════════════════════════════════════════════════════════════════ */

const PARTICLE_POSITIONS = [
  { left: "3%", delay: "0s", duration: "4s", size: 10 },
  { left: "18%", delay: "0.7s", duration: "3.5s", size: 8 },
  { left: "33%", delay: "1.2s", duration: "4.5s", size: 11 },
  { left: "55%", delay: "0.3s", duration: "3.8s", size: 9 },
  { left: "72%", delay: "1.5s", duration: "4.2s", size: 10 },
  { left: "90%", delay: "0.9s", duration: "3.6s", size: 8 },
];

/* Holi gets special color-coded particles */
const HOLI_COLORS = ["#FF1744", "#FF9100", "#FFEA00", "#00E676", "#2979FF", "#D500F9"];

function getActiveFestivals(): Festival[] {
  const now = new Date();

  return FESTIVALS.filter((f) => {
    // Parse start/end into dates for the current year
    const year = now.getFullYear();
    const start = new Date(`${year}-${f.dateStart}T00:00:00`);
    const end = new Date(`${year}-${f.dateEnd}T23:59:59`);

    // Extend: 1 day before only (no trail after end date)
    const extStart = new Date(start);
    extStart.setDate(extStart.getDate() - 1);
    const extEnd = new Date(end);

    return now >= extStart && now <= extEnd;
  });
}

const DISMISS_KEY = "jayoti_banner_dismissed";

/* ═══════════════════════════════════════════════════════════════════════
   Keyframes injected once via <style> tag
   ═══════════════════════════════════════════════════════════════════════ */

const KEYFRAMES = `
@keyframes festive-float {
  0%, 100% { transform: translateY(0) scale(1); opacity: 0.5; }
  50% { transform: translateY(-6px) scale(1.1); opacity: 0.85; }
}
@keyframes festive-twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 0.9; }
}
@keyframes festive-glow-pulse {
  0%, 100% { box-shadow: 0 0 8px var(--festive-glow, transparent); }
  50% { box-shadow: 0 0 16px var(--festive-glow, transparent), 0 0 24px var(--festive-glow, transparent); }
}
@keyframes festive-shimmer {
  0% { background-position: -200% center; }
  100% { background-position: 200% center; }
}
@keyframes holi-splash {
  0% { transform: scale(0.8); opacity: 0.6; }
  50% { transform: scale(1.2); opacity: 0.9; }
  100% { transform: scale(0.8); opacity: 0.6; }
}
@keyframes tricolor-border {
  0% { border-image-source: linear-gradient(90deg, #FF9933, #FFFFFF, #138808); }
  33% { border-image-source: linear-gradient(90deg, #138808, #FF9933, #FFFFFF); }
  66% { border-image-source: linear-gradient(90deg, #FFFFFF, #138808, #FF9933); }
  100% { border-image-source: linear-gradient(90deg, #FF9933, #FFFFFF, #138808); }
}
`;

export default function FestiveBanner() {
  const [festivals, setFestivals] = useState<Festival[]>([]);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const active = getActiveFestivals();
    setFestivals(active);

    // Check if dismissed today
    try {
      const saved = localStorage.getItem(DISMISS_KEY);
      if (saved === new Date().toISOString().split("T")[0]) {
        setDismissed(true);
      }
    } catch {}
  }, []);

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, new Date().toISOString().split("T")[0]);
    } catch {}
  };

  if (dismissed || festivals.length === 0) return null;

  return (
    <>
      {/* Inject keyframes once */}
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />

      <div>
        {festivals.map((f) => {
          const theme = f.theme || "generic";
          const deco = getDecoration(theme);

          return (
            <FestiveBannerRow
              key={f.name}
              festival={f}
              theme={theme}
              decoration={deco}
              onDismiss={dismiss}
            />
          );
        })}
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Individual banner row — memoized for performance
   ═══════════════════════════════════════════════════════════════════════ */

function FestiveBannerRow({
  festival: f,
  theme,
  decoration: deco,
  onDismiss,
}: {
  festival: Festival;
  theme: FestiveTheme;
  decoration: DecorationConfig;
  onDismiss: () => void;
}) {
  /* Tricolor gets an animated gradient border */
  const isTricolor = theme === "tricolor";
  const isDiwali = theme === "diwali";
  const isHoli = theme === "holi";
  const isChristmas = theme === "christmas";

  const containerStyle: React.CSSProperties = {
    background: f.gradient,
    color: f.textColor || "#fff",
    position: "relative",
    overflow: "hidden",
    // Glow pulse via CSS variable
    ["--festive-glow" as string]: deco.glowColor,
    animation: isDiwali
      ? "festive-glow-pulse 3s ease-in-out infinite"
      : undefined,
    // Tricolor animated border
    ...(isTricolor
      ? {
          borderBottom: "3px solid",
          borderImage: "linear-gradient(90deg, #FF9933, #FFFFFF, #138808) 1",
        }
      : deco.borderStyle
        ? { borderBottom: deco.borderStyle }
        : {}),
  };

  /* Shimmer overlay for Diwali golden glow */
  const shimmerOverlay = isDiwali ? (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(90deg, transparent 0%, rgba(255,215,0,0.15) 25%, rgba(255,215,0,0.25) 50%, rgba(255,215,0,0.15) 75%, transparent 100%)",
        backgroundSize: "200% 100%",
        animation: "festive-shimmer 4s linear infinite",
        pointerEvents: "none",
      }}
    />
  ) : null;

  /* Holi rainbow overlay */
  const holiOverlay = isHoli ? (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(90deg, rgba(255,23,68,0.1), rgba(255,145,0,0.1), rgba(255,234,0,0.1), rgba(0,230,118,0.1), rgba(41,121,255,0.1), rgba(213,0,249,0.1))",
        backgroundSize: "200% 100%",
        animation: "festive-shimmer 6s linear infinite",
        pointerEvents: "none",
      }}
    />
  ) : null;

  return (
    <div
      className="relative flex items-center justify-center gap-2 px-4 py-2.5 text-center text-[13px] font-[600]"
      style={containerStyle}
    >
      {shimmerOverlay}
      {holiOverlay}

      {/* Floating particles */}
      {PARTICLE_POSITIONS.map((pos, i) => {
        const char = deco.particles[i % deco.particles.length];
        const particleColor =
          isHoli ? HOLI_COLORS[i % HOLI_COLORS.length] : undefined;

        return (
          <span
            key={i}
            aria-hidden
            style={{
              position: "absolute",
              left: pos.left,
              top: "50%",
              transform: "translateY(-50%)",
              fontSize: `${pos.size}px`,
              animation: isHoli
                ? `holi-splash ${pos.duration} ease-in-out ${pos.delay} infinite`
                : `festive-float ${pos.duration} ease-in-out ${pos.delay} infinite`,
              pointerEvents: "none",
              zIndex: 0,
              opacity: 0.5,
              color: particleColor,
              // For Holi dots, use background blobs
              ...(isHoli && char === "●"
                ? {
                    width: `${pos.size + 4}px`,
                    height: `${pos.size + 4}px`,
                    borderRadius: "50%",
                    backgroundColor: particleColor,
                    fontSize: 0,
                    filter: "blur(1px)",
                  }
                : {}),
            }}
          >
            {isHoli && char === "●" ? "" : char}
          </span>
        );
      })}

      {/* Christmas snowflake extras on the edges */}
      {isChristmas && (
        <>
          <span
            aria-hidden
            style={{
              position: "absolute",
              left: "8%",
              top: "20%",
              fontSize: "14px",
              animation: "festive-twinkle 2.5s ease-in-out 0s infinite",
              pointerEvents: "none",
              opacity: 0.4,
            }}
          >
            ❄
          </span>
          <span
            aria-hidden
            style={{
              position: "absolute",
              right: "8%",
              top: "30%",
              fontSize: "12px",
              animation: "festive-twinkle 3s ease-in-out 0.5s infinite",
              pointerEvents: "none",
              opacity: 0.4,
            }}
          >
            ❄
          </span>
        </>
      )}

      {/* Content layer — above particles */}
      <span className="relative z-[1] text-[16px]">{f.emoji}</span>
      <span className="relative z-[1]">{f.greeting}</span>
      <span className="relative z-[1] text-[16px]">{f.emoji}</span>

      {/* Dismiss button */}
      <button
        onClick={onDismiss}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-[2] text-[16px] opacity-60 hover:opacity-100 transition-opacity"
        aria-label="Dismiss"
      >
        ✕
      </button>
    </div>
  );
}
