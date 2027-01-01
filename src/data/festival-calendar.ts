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
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1569025690938-a00729c9e1f9?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1508361001413-7a9dca21d08a?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1569025690938-a00729c9e1f9?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1604948501466-4e9c339b9c24?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1604948501466-4e9c339b9c24?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1534430480872-3498386e7856?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1569025690938-a00729c9e1f9?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1508361001413-7a9dca21d08a?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(26,26,46,0.85), rgba(255,215,0,0.6))",
    textColor: "#FFD700",
    tone: "festive",
    priority: 85,
  },
  // ── Lohri ──
  { id: "lohri", name: "Happy Lohri!", greeting: "May the Lohri fire burn away all sadness.", nativeGreeting: "लोहड़ी दीयां लख लख वधाईयां", dates: { fixed: { start: "01-13", end: "01-13" } }, heroes: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,102,0,0.85), rgba(255,165,0,0.75))", textColor: "#ffffff", tone: "festive", priority: 65 },
  // ── Pongal ──
  { id: "pongal", name: "Happy Pongal!", greeting: "May the harvest bring abundance and joy.", nativeGreeting: "பொங்கல் வாழ்த்துக்கள்", dates: { fixed: { start: "01-15", end: "01-16" } }, heroes: [
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,153,0,0.85), rgba(255,215,0,0.7))", textColor: "#1a1a1a", tone: "festive", priority: 70 },
  // ── Shivaji Jayanti ──
  { id: "shivaji-jayanti", name: "Shivaji Jayanti", greeting: "Honoring the great Maratha warrior king.", nativeGreeting: "छत्रपती शिवाजी महाराज की जय!", dates: { fixed: { start: "02-19", end: "02-19" } }, heroes: [
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1569025690938-a00729c9e1f9?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,102,0,0.85), rgba(255,153,51,0.7))", textColor: "#ffffff", tone: "festive", priority: 60 },
  // ── Maha Shivaratri (movable) ──
  { id: "maha-shivaratri", name: "Maha Shivaratri", greeting: "Om Namah Shivaya — May Lord Shiva bless you.", nativeGreeting: "महाशिवरात्रि की शुभकामनाएँ", dates: { movable: { 2026: { start: "02-15", end: "02-15" }, 2027: { start: "02-26", end: "02-26" }, 2028: { start: "02-14", end: "02-14" } } }, heroes: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1604948501466-4e9c339b9c24?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(27,20,100,0.85), rgba(61,31,142,0.75))", textColor: "#ffffff", tone: "festive", priority: 70 },
  // ── Ugadi / Gudi Padwa (movable) ──
  { id: "ugadi", name: "Happy Ugadi!", greeting: "May the new year bring prosperity and happiness.", nativeGreeting: "गुढी पाडव्याच्या शुभेच्छा!", dates: { movable: { 2026: { start: "03-19", end: "03-19" }, 2027: { start: "03-30", end: "03-30" }, 2028: { start: "03-18", end: "03-18" } } }, heroes: [
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,153,51,0.85), rgba(255,215,0,0.7))", textColor: "#1a1a1a", tone: "festive", priority: 70 },
  // ── Ram Navami (movable) ──
  { id: "ram-navami", name: "Happy Ram Navami!", greeting: "Jai Shri Ram! Celebrating the birth of Lord Rama.", nativeGreeting: "जय श्री राम!", dates: { movable: { 2026: { start: "03-27", end: "03-27" }, 2027: { start: "04-06", end: "04-06" }, 2028: { start: "03-25", end: "03-25" } } }, heroes: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1604948501466-4e9c339b9c24?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,153,51,0.85), rgba(255,215,0,0.7))", textColor: "#1a1a1a", tone: "festive", priority: 70 },
  // ── Baisakhi ──
  { id: "baisakhi", name: "Happy Baisakhi!", greeting: "Celebrating the harvest and Sikh New Year.", nativeGreeting: "ਬੈਸਾਖੀ ਦੀਆਂ ਮੁਬਾਰਕਾਂ", dates: { fixed: { start: "04-13", end: "04-13" } }, heroes: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,215,0,0.85), rgba(255,165,0,0.75))", textColor: "#1a1a1a", tone: "festive", priority: 65 },
  // ── Mother's Day (2nd Sunday May — movable US) ──
  { id: "mothers-day", name: "Happy Mother's Day!", greeting: "Celebrating the love and strength of mothers everywhere.", dates: { movable: { 2026: { start: "05-10", end: "05-10" }, 2027: { start: "05-09", end: "05-09" }, 2028: { start: "05-14", end: "05-14" } } }, heroes: [
      "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1508361001413-7a9dca21d08a?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,105,180,0.8), rgba(255,20,147,0.7))", textColor: "#ffffff", tone: "festive", priority: 60 },
  // ── Buddha Purnima (movable) ──
  { id: "buddha-purnima", name: "Happy Buddha Purnima!", greeting: "May the teachings of Buddha guide your path.", nativeGreeting: "बुद्ध पूर्णिमा", dates: { movable: { 2026: { start: "05-01", end: "05-01" }, 2027: { start: "05-12", end: "05-12" }, 2028: { start: "05-01", end: "05-01" } } }, heroes: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1604948501466-4e9c339b9c24?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(232,213,183,0.85), rgba(93,78,55,0.7))", textColor: "#5D4E37", tone: "respectful", priority: 60 },
  // ── Memorial Day (last Monday May — respectful) ──
  { id: "memorial-day", name: "Memorial Day", greeting: "Honoring those who gave everything for our freedom.", dates: { movable: { 2026: { start: "05-25", end: "05-25" }, 2027: { start: "05-31", end: "05-31" }, 2028: { start: "05-29", end: "05-29" } } }, heroes: [
      "https://images.unsplash.com/photo-1534430480872-3498386e7856?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1569025690938-a00729c9e1f9?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(0,40,104,0.85), rgba(191,10,48,0.75))", textColor: "#ffffff", tone: "respectful", priority: 65 },
  // ── Father's Day (3rd Sunday June — movable US) ──
  { id: "fathers-day", name: "Happy Father's Day!", greeting: "Celebrating the dads who shape our world.", dates: { movable: { 2026: { start: "06-21", end: "06-21" }, 2027: { start: "06-20", end: "06-20" }, 2028: { start: "06-18", end: "06-18" } } }, heroes: [
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1508361001413-7a9dca21d08a?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(0,40,104,0.8), rgba(20,60,120,0.7))", textColor: "#ffffff", tone: "festive", priority: 55 },
  // ── Rath Yatra (movable) ──
  { id: "rath-yatra", name: "Happy Rath Yatra!", greeting: "Celebrating the chariot festival of Lord Jagannath.", nativeGreeting: "ରଥଯାତ୍ରା", dates: { movable: { 2026: { start: "06-17", end: "06-17" }, 2027: { start: "06-27", end: "06-27" }, 2028: { start: "06-16", end: "06-16" } } }, heroes: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1604948501466-4e9c339b9c24?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,215,0,0.85), rgba(255,102,0,0.75))", textColor: "#ffffff", tone: "festive", priority: 65 },
  // ── Raksha Bandhan (movable) ──
  { id: "raksha-bandhan", name: "Happy Raksha Bandhan!", greeting: "Celebrating the beautiful bond between siblings.", nativeGreeting: "रक्षाबंधनाच्या शुभेच्छा", dates: { movable: { 2026: { start: "07-30", end: "07-30" }, 2027: { start: "08-09", end: "08-09" }, 2028: { start: "07-28", end: "07-28" } } }, heroes: [
      "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1508361001413-7a9dca21d08a?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,105,180,0.85), rgba(255,215,0,0.7))", textColor: "#ffffff", tone: "festive", priority: 70 },
  // ── Janmashtami (movable) ──
  { id: "janmashtami", name: "Happy Janmashtami!", greeting: "Celebrating the birth of Lord Krishna.", nativeGreeting: "जन्माष्टमी की शुभकामनाएँ", dates: { movable: { 2026: { start: "08-05", end: "08-05" }, 2027: { start: "08-16", end: "08-16" }, 2028: { start: "08-05", end: "08-05" } } }, heroes: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1604948501466-4e9c339b9c24?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(21,101,192,0.85), rgba(255,215,0,0.7))", textColor: "#ffffff", tone: "festive", priority: 75 },
  // ── Onam (movable) ──
  { id: "onam", name: "Happy Onam!", greeting: "May the spirit of Onam fill your heart with joy.", nativeGreeting: "ഓണാശംസകൾ", dates: { movable: { 2026: { start: "08-24", end: "08-24" }, 2027: { start: "09-05", end: "09-05" }, 2028: { start: "08-24", end: "08-24" } } }, heroes: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,215,0,0.85), rgba(34,139,34,0.75))", textColor: "#1a1a1a", tone: "festive", priority: 70 },
  // ── Labor Day (1st Monday Sep — movable US) ──
  { id: "labor-day", name: "Happy Labor Day!", greeting: "Honoring American workers and the labor movement.", dates: { movable: { 2026: { start: "09-07", end: "09-07" }, 2027: { start: "09-06", end: "09-06" }, 2028: { start: "09-04", end: "09-04" } } }, heroes: [
      "https://images.unsplash.com/photo-1534430480872-3498386e7856?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1569025690938-a00729c9e1f9?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(0,40,104,0.85), rgba(191,10,48,0.75))", textColor: "#ffffff", tone: "festive", priority: 55 },
  // ── Navratri (movable) ──
  { id: "navratri", name: "Happy Navratri!", greeting: "Nine nights of devotion, dance, and celebration.", nativeGreeting: "नवरात्री की शुभकामनाएँ", dates: { movable: { 2026: { start: "10-02", end: "10-11" }, 2027: { start: "09-22", end: "10-01" }, 2028: { start: "10-10", end: "10-19" } } }, heroes: [
      "https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,23,68,0.8), rgba(213,0,249,0.7), rgba(0,230,118,0.6))", textColor: "#ffffff", tone: "festive", priority: 80 },
  // ── Durga Puja (movable) ──
  { id: "durga-puja", name: "Happy Durga Puja!", greeting: "Celebrating the triumph of good over evil.", nativeGreeting: "শুভ দুর্গাপূজা!", dates: { movable: { 2026: { start: "10-08", end: "10-12" }, 2027: { start: "09-28", end: "10-02" }, 2028: { start: "10-16", end: "10-20" } } }, heroes: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1604948501466-4e9c339b9c24?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(220,20,60,0.85), rgba(255,215,0,0.7))", textColor: "#ffffff", tone: "festive", priority: 80 },
  // ── Dussehra (movable) ──
  { id: "dussehra", name: "Happy Dussehra!", greeting: "Victory of good over evil — Jai Shri Ram!", nativeGreeting: "विजयादशमी की शुभकामनाएँ", dates: { movable: { 2026: { start: "10-12", end: "10-12" }, 2027: { start: "10-02", end: "10-02" }, 2028: { start: "10-20", end: "10-20" } } }, heroes: [
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,102,0,0.85), rgba(255,215,0,0.7))", textColor: "#ffffff", tone: "festive", priority: 80 },
  // ── Bhai Dooj (movable, 2 days after Diwali) ──
  { id: "bhai-dooj", name: "Happy Bhai Dooj!", greeting: "Celebrating the bond of brothers and sisters.", nativeGreeting: "भाई दूज की शुभकामनाएँ", dates: { movable: { 2026: { start: "10-15", end: "10-15" }, 2027: { start: "10-25", end: "10-25" }, 2028: { start: "11-12", end: "11-12" } } }, heroes: [
      "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1508361001413-7a9dca21d08a?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,105,180,0.85), rgba(255,215,0,0.7))", textColor: "#ffffff", tone: "festive", priority: 65 },
  // ── Guru Nanak Jayanti (movable) ──
  { id: "guru-nanak", name: "Guru Nanak Jayanti", greeting: "Celebrating the birth of Guru Nanak Dev Ji.", nativeGreeting: "ਗੁਰੂ ਨਾਨਕ ਜਯੰਤੀ", dates: { movable: { 2026: { start: "10-25", end: "10-25" }, 2027: { start: "11-05", end: "11-05" }, 2028: { start: "10-23", end: "10-23" } } }, heroes: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1604948501466-4e9c339b9c24?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,215,0,0.85), rgba(255,165,0,0.75))", textColor: "#1a1a1a", tone: "festive", priority: 70 },
  // ── NYE Countdown (Dec 26-30) ──
  { id: "nye-countdown", name: "New Year is Almost Here!", greeting: "The countdown has begun — make it count!", dates: { fixed: { start: "12-26", end: "12-30" } }, heroes: [
      "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(26,26,46,0.85), rgba(233,69,96,0.6))", textColor: "#ffffff", tone: "festive", priority: 50 },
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
