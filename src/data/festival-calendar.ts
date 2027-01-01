/**
 * Festival calendar — automated date-driven hero rotation.
 * Adding a festival = adding a row. No manual yearly edits for fixed dates.
 * Movable dates (lunar) need yearly update with sources.
 * Eid/Ramadan excluded per Bhaskar directive.
 */

export interface FestivalConfig {
  id: string;
  name: string;
  greeting: string;
  nativeGreeting?: string;
  /** Date windows: [start, end] as MM-DD for fixed, or year-keyed for movable */
  dates: {
    fixed?: { start: string; end: string }; // MM-DD
    movable?: Record<number, { start: string; end: string }>; // year -> MM-DD
  };
  /** Hero image URLs (3 variants A/B/C) — license-free only */
  heroes: string[];
  /** Gradient overlay for text readability */
  gradient: string;
  textColor: string;
  /** Tone: 'festive' | 'respectful' (MLK, Memorial Day) */
  tone: "festive" | "respectful";
  /** Priority for overlap resolution (higher wins) */
  priority: number;
  /** Attribution for CC BY/CC BY-SA photos */
  attribution?: string;
}

export const FESTIVAL_CALENDAR: FestivalConfig[] = [
  // ── New Year ──
  {
    id: "new-year",
    name: "Happy New Year!",
    greeting: "Wishing you a wonderful new year!",
    nativeGreeting: "नव वर्ष की शुभकामनाएँ",
    dates: { fixed: { start: "01-01", end: "01-02" } },
    heroes: [
      "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1514862297682-3f29f15a3e16?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1482330454287-2ab63cc4ce9e?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(26,26,46,0.85), rgba(15,52,96,0.75))",
    textColor: "#FFD700",
    tone: "festive",
    priority: 90,
  },
  // ── Makar Sankranti / Pongal ──
  {
    id: "makar-sankranti",
    name: "Happy Makar Sankranti!",
    greeting: "May the sun bring warmth and joy to your life.",
    nativeGreeting: "तिल गुड़ घ्या, गोड गोड बोला",
    dates: { fixed: { start: "01-14", end: "01-15" } },
    heroes: [
      "https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1605649461096-0ae35a48d89c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1548905643-0c03ff1b1e0a?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(255,153,0,0.8), rgba(255,215,0,0.7))",
    textColor: "#1a1a1a",
    tone: "festive",
    priority: 70,
  },
  // ── Republic Day ──
  {
    id: "republic-day",
    name: "Happy Republic Day!",
    greeting: "Celebrating the spirit of our Constitution.",
    nativeGreeting: "गणतंत्र दिवस की शुभकामनाएँ",
    dates: { fixed: { start: "01-26", end: "01-26" } },
    heroes: [
      "https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(255,153,51,0.85), rgba(19,136,8,0.75))",
    textColor: "#ffffff",
    tone: "festive",
    priority: 80,
  },
  // ── Valentine's Day ──
  {
    id: "valentines-day",
    name: "Happy Valentine's Day!",
    greeting: "Celebrate love today and every day.",
    dates: { fixed: { start: "02-14", end: "02-14" } },
    heroes: [
      "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1455587734955-081b22074882?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(255,23,68,0.8), rgba(255,64,129,0.7))",
    textColor: "#ffffff",
    tone: "festive",
    priority: 50,
  },
  // ── Holi (movable — lunar) ──
  {
    id: "holi",
    name: "Happy Holi!",
    greeting: "May your life be as colorful as this festival!",
    nativeGreeting: "होली की शुभकामनाएँ",
    dates: {
      movable: {
        2026: { start: "03-03", end: "03-04" },
        2027: { start: "03-14", end: "03-15" },
        2028: { start: "03-02", end: "03-03" },
      },
    },
    heroes: [
      "https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1551757891-0c2f238b5b27?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1583922146953-4068b5aa1072?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(255,23,68,0.7), rgba(0,230,118,0.6), rgba(41,121,255,0.7))",
    textColor: "#ffffff",
    tone: "festive",
    priority: 85,
  },
  // ── Independence Day (India) ──
  {
    id: "independence-day-india",
    name: "Happy Independence Day!",
    greeting: "Jai Hind! Celebrating freedom and unity.",
    nativeGreeting: "स्वातंत्र्य दिनाच्या शुभेच्छा",
    dates: { fixed: { start: "08-15", end: "08-15" } },
    heroes: [
      "https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(255,153,51,0.85), rgba(19,136,8,0.75))",
    textColor: "#ffffff",
    tone: "festive",
    priority: 85,
  },
  // ── Ganesh Chaturthi (movable) ──
  {
    id: "ganesh-chaturthi",
    name: "Ganpati Bappa Morya!",
    greeting: "May Lord Ganesha bless you with wisdom and prosperity.",
    nativeGreeting: "गणपती बाप्पा मोरया!",
    dates: {
      movable: {
        2026: { start: "08-17", end: "08-27" },
        2027: { start: "08-27", end: "09-06" },
        2028: { start: "08-16", end: "08-26" },
      },
    },
    heroes: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1582547844381-f194601df529?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1604948501466-4e9c339b9c24?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(255,69,0,0.85), rgba(255,215,0,0.7))",
    textColor: "#ffffff",
    tone: "festive",
    priority: 80,
  },
  // ── Diwali (movable) ──
  {
    id: "diwali",
    name: "Happy Diwali!",
    greeting: "May the festival of lights illuminate your life with joy.",
    nativeGreeting: "शुभ दीपावली 🪔✨",
    dates: {
      movable: {
        2026: { start: "10-10", end: "10-14" },
        2027: { start: "10-20", end: "10-24" },
        2028: { start: "11-07", end: "11-11" },
      },
    },
    heroes: [
      "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1574068861036-e1e6bf950d5b?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1607450893670-6c5b3be1943e?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(255,153,51,0.85), rgba(255,215,0,0.7), rgba(255,102,0,0.8))",
    textColor: "#ffffff",
    tone: "festive",
    priority: 95,
  },
  // ── MLK Day (3rd Monday January — respectful) ──
  {
    id: "mlk-day",
    name: "Martin Luther King Jr. Day",
    greeting: "Honoring the dream of equality and justice.",
    dates: { fixed: { start: "01-20", end: "01-20" } }, // 2025: Jan 20
    heroes: [
      "https://images.unsplash.com/photo-1569025690938-a00729c9e1f9?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1584735174914-6dae03f46f05?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(0,40,104,0.85), rgba(20,20,40,0.8))",
    textColor: "#ffffff",
    tone: "respectful",
    priority: 60,
  },
  // ── US Independence Day ──
  {
    id: "july-4th",
    name: "Happy 4th of July!",
    greeting: "Celebrating freedom and independence.",
    dates: { fixed: { start: "07-04", end: "07-04" } },
    heroes: [
      "https://images.unsplash.com/photo-1534430480872-3498386e7856?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1550850839-8dc894ed385a?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(0,40,104,0.85), rgba(191,10,48,0.75))",
    textColor: "#ffffff",
    tone: "festive",
    priority: 80,
  },
  // ── Halloween ──
  {
    id: "halloween",
    name: "Happy Halloween!",
    greeting: "Trick or treat! Have a spooky good time.",
    dates: { fixed: { start: "10-31", end: "10-31" } },
    heroes: [
      "https://images.unsplash.com/photo-1509557965875-b88c97052f0e?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1508361001413-7a9dca21d08a?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1540587659271-3e1f5b11bbac?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(255,102,0,0.85), rgba(26,26,26,0.8))",
    textColor: "#FF6600",
    tone: "festive",
    priority: 60,
  },
  // ── Thanksgiving (4th Thursday November — movable US) ──
  {
    id: "thanksgiving",
    name: "Happy Thanksgiving!",
    greeting: "Grateful for family, friends, and community.",
    dates: {
      movable: {
        2026: { start: "11-26", end: "11-26" },
        2027: { start: "11-25", end: "11-25" },
        2028: { start: "11-23", end: "11-23" },
      },
    },
    heroes: [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1542379653-b928db1aac4c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1504197885169-5e0e9b0f3a08?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(139,69,19,0.85), rgba(210,105,30,0.75))",
    textColor: "#FFD700",
    tone: "festive",
    priority: 75,
  },
  // ── Christmas ──
  {
    id: "christmas",
    name: "Merry Christmas!",
    greeting: "Wishing you joy, peace, and love this holiday season.",
    dates: { fixed: { start: "12-24", end: "12-25" } },
    heroes: [
      "https://images.unsplash.com/photo-1543589077-47d81606c1bf?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1512389142860-9c449e58a814?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1482517967863-00e15c9b44be?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(196,30,58,0.85), rgba(45,90,39,0.75))",
    textColor: "#ffffff",
    tone: "festive",
    priority: 80,
  },
  // ── New Year's Eve ──
  {
    id: "new-years-eve",
    name: "Happy New Year's Eve!",
    greeting: "Cheers to new beginnings!",
    dates: { fixed: { start: "12-31", end: "12-31" } },
    heroes: [
      "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1514862297682-3f29f15a3e16?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1482330454287-2ab63cc4ce9e?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(26,26,46,0.85), rgba(255,215,0,0.6))",
    textColor: "#FFD700",
    tone: "festive",
    priority: 85,
  },
];

/**
 * Get the active festival for a given date (PT timezone).
 * Returns the highest-priority festival whose window contains the date.
 */
export function getActiveFestival(date?: Date): FestivalConfig | null {
  const now = date || new Date();
  const ptStr = now.toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" });
  const [m, d, y] = ptStr.split("/");
  const mmdd = `${m}-${d}`;
  const year = Number(y);

  const matches: FestivalConfig[] = [];

  for (const fest of FESTIVAL_CALENDAR) {
    let start: string | undefined;
    let end: string | undefined;

    if (fest.dates.fixed) {
      start = fest.dates.fixed.start;
      end = fest.dates.fixed.end;
    } else if (fest.dates.movable?.[year]) {
      start = fest.dates.movable[year].start;
      end = fest.dates.movable[year].end;
    }

    if (!start || !end) continue;

    // Simple date range check (same year, no year wrap needed for most festivals)
    if (mmdd >= start && mmdd <= end) {
      matches.push(fest);
    }
  }

  if (matches.length === 0) return null;

  // Return highest priority
  return matches.sort((a, b) => b.priority - a.priority)[0];
}

/**
 * Get festival by ID (for ?festival= QA override)
 */
export function getFestivalById(id: string): FestivalConfig | null {
  return FESTIVAL_CALENDAR.find(f => f.id === id) || null;
}

/**
 * Pick a random variant (0-2), avoiding same variant twice in a row
 * using sessionStorage.
 */
export function pickVariant(festivalId: string, variantCount: number): number {
  if (typeof window === "undefined") return 0;
  const key = `jayoti-festival-variant-${festivalId}`;
  const last = sessionStorage.getItem(key);
  let pick: number;
  do {
    pick = Math.floor(Math.random() * variantCount);
  } while (variantCount > 1 && String(pick) === last);
  sessionStorage.setItem(key, String(pick));
  return pick;
}
