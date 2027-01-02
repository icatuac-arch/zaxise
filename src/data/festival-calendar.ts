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
    dates: { fixed: { start: "01-01", end: "01-01" } },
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
      "https://images.unsplash.com/photo-1548013146-72479768bada?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1474552226712-ac0f0961a954?w=1600&h=900&fit=crop",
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
        2027: { start: "03-21", end: "03-22" },
        2028: { start: "03-10", end: "03-11" },
      },
    },
    heroes: [
      "https://images.unsplash.com/photo-1603228254119-e6a4d095dc59?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1663154048558-2510385fee89?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1489993360877-883980cc7333?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1486299267070-83823f5448dd?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=1600&h=900&fit=crop",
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
        2026: { start: "09-14", end: "09-24" },
        2027: { start: "09-04", end: "09-14" },
        2028: { start: "08-23", end: "09-02" },
      },
    },
    heroes: [
      "https://images.unsplash.com/photo-1610085927744-7217728267a6?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1607604760190-ec9ccc12156e?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1567591414240-e9c1e59f3e06?w=1600&h=900&fit=crop",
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
        2026: { start: "11-06", end: "11-10" },
        2027: { start: "10-27", end: "10-31" },
        2028: { start: "10-15", end: "10-19" },
      },
    },
    heroes: [
      "https://images.unsplash.com/photo-1577083753695-e010191bacb5?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1605292356183-a77d0a9c9d1d?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1606285461069-80ba562575dd?w=1600&h=900&fit=crop",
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
    dates: { movable: { 2026: { start: "01-19", end: "01-19" }, 2027: { start: "01-18", end: "01-18" }, 2028: { start: "01-17", end: "01-17" } } }, // 2025: Jan 20
    heroes: [
      "https://images.unsplash.com/photo-1617292793731-a12d8b6ac145?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1625065857066-2a56100c9f82?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1595618621922-6fe6f2005f13?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1508433957232-3107f5fd5995?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1569163139599-0f4517e36f51?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1603827457577-609e6f42a45e?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1477414348463-c0eb7f1359b6?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1517495306984-f84210f9daa8?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=1600&h=900&fit=crop",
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
      "https://images.unsplash.com/photo-1482517967863-00e15c9b44be?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1545622783-b3e021430fee?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1576919228236-a097c32a5cd4?w=1600&h=900&fit=crop",
    ],
    gradient: "linear-gradient(135deg, rgba(26,26,46,0.85), rgba(255,215,0,0.6))",
    textColor: "#FFD700",
    tone: "festive",
    priority: 85,
  },
  // ── Lohri ──
  { id: "lohri", name: "Happy Lohri!", greeting: "May the Lohri fire burn away all sadness.", nativeGreeting: "लोहड़ी दीयां लख लख वधाईयां", dates: { fixed: { start: "01-13", end: "01-13" } }, heroes: [
      "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,102,0,0.85), rgba(255,165,0,0.75))", textColor: "#ffffff", tone: "festive", priority: 65 },
  // ── Pongal ──
  { id: "pongal", name: "Happy Pongal!", greeting: "May the harvest bring abundance and joy.", nativeGreeting: "பொங்கல் வாழ்த்துக்கள்", dates: { fixed: { start: "01-15", end: "01-16" } }, heroes: [
      "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,153,0,0.85), rgba(255,215,0,0.7))", textColor: "#1a1a1a", tone: "festive", priority: 70 },
  // ── Shivaji Jayanti ──
  { id: "shivaji-jayanti", name: "Shivaji Jayanti", greeting: "Honoring the great Maratha warrior king.", nativeGreeting: "छत्रपती शिवाजी महाराज की जय!", dates: { fixed: { start: "02-19", end: "02-19" } }, heroes: [
      "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1470104240373-bc1812eddc9f?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,102,0,0.85), rgba(255,153,51,0.7))", textColor: "#ffffff", tone: "festive", priority: 60 },
  // ── Maha Shivaratri (movable) ──
  { id: "maha-shivaratri", name: "Maha Shivaratri", greeting: "Om Namah Shivaya — May Lord Shiva bless you.", nativeGreeting: "महाशिवरात्रि की शुभकामनाएँ", dates: { movable: { 2026: { start: "02-15", end: "02-15" }, 2027: { start: "02-26", end: "02-26" }, 2028: { start: "02-14", end: "02-14" } } }, heroes: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1604948501466-4e9c339b9c24?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(27,20,100,0.85), rgba(61,31,142,0.75))", textColor: "#ffffff", tone: "festive", priority: 70 },
  // ── Ugadi / Gudi Padwa (movable) ──
  { id: "ugadi", name: "Happy Ugadi!", greeting: "May the new year bring prosperity and happiness.", nativeGreeting: "ಯುಗಾದಿ ಹಬ್ಬದ ಶುಭಾಶಯಗಳು! ఉగాది శుభాకాంక్షలు!", dates: { movable: { 2026: { start: "03-19", end: "03-19" }, 2027: { start: "03-30", end: "03-30" }, 2028: { start: "03-18", end: "03-18" } } }, heroes: [
      "https://images.unsplash.com/photo-1741462117003-f8105bee4524?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1783255166212-8332cdd15a43?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1584583737412-4b6d9cc38e6d?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,153,51,0.85), rgba(255,215,0,0.7))", textColor: "#1a1a1a", tone: "festive", priority: 70 },
  // ── Ram Navami (movable) ──
  { id: "ram-navami", name: "Happy Ram Navami!", greeting: "Jai Shri Ram! Celebrating the birth of Lord Rama.", nativeGreeting: "जय श्री राम!", dates: { movable: { 2026: { start: "03-27", end: "03-27" }, 2027: { start: "04-06", end: "04-06" }, 2028: { start: "03-25", end: "03-25" } } }, heroes: [
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1491002052546-bf38f186af56?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1542332213-31f87348057f?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,153,51,0.85), rgba(255,215,0,0.7))", textColor: "#1a1a1a", tone: "festive", priority: 70 },
  // ── Baisakhi ──
  { id: "baisakhi", name: "Happy Baisakhi!", greeting: "Celebrating the harvest and Sikh New Year.", nativeGreeting: "ਬੈਸਾਖੀ ਦੀਆਂ ਮੁਬਾਰਕਾਂ", dates: { fixed: { start: "04-13", end: "04-13" } }, heroes: [
      "https://images.unsplash.com/photo-1484950763426-56b5bf172dbb?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1504567961542-e24d9439a724?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,215,0,0.85), rgba(255,165,0,0.75))", textColor: "#1a1a1a", tone: "festive", priority: 65 },
  // ── Mother's Day (2nd Sunday May — movable US) ──
  { id: "mothers-day", name: "Happy Mother's Day!", greeting: "Celebrating the love and strength of mothers everywhere.", dates: { movable: { 2026: { start: "05-10", end: "05-10" }, 2027: { start: "05-09", end: "05-09" }, 2028: { start: "05-14", end: "05-14" } } }, heroes: [
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1508361001413-7a9dca21d08a?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,105,180,0.8), rgba(255,20,147,0.7))", textColor: "#ffffff", tone: "festive", priority: 60 },
  // ── Buddha Purnima (movable) ──
  { id: "buddha-purnima", name: "Happy Buddha Purnima!", greeting: "May the teachings of Buddha guide your path.", nativeGreeting: "बुद्ध पूर्णिमा", dates: { movable: { 2026: { start: "05-01", end: "05-01" }, 2027: { start: "05-12", end: "05-12" }, 2028: { start: "05-01", end: "05-01" } } }, heroes: [
      "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1499002238440-d264edd596ec?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1490682143684-14369e18dce8?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(232,213,183,0.85), rgba(93,78,55,0.7))", textColor: "#5D4E37", tone: "respectful", priority: 60 },
  // ── Memorial Day (last Monday May — respectful) ──
  { id: "memorial-day", name: "Memorial Day", greeting: "Honoring those who gave everything for our freedom.", dates: { movable: { 2026: { start: "05-25", end: "05-25" }, 2027: { start: "05-31", end: "05-31" }, 2028: { start: "05-29", end: "05-29" } } }, heroes: [
      "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1550850839-8dc894ed385a?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(0,40,104,0.85), rgba(191,10,48,0.75))", textColor: "#ffffff", tone: "respectful", priority: 65 },
  // ── Father's Day (3rd Sunday June — movable US) ──
  { id: "fathers-day", name: "Happy Father's Day!", greeting: "Celebrating the dads who shape our world.", dates: { movable: { 2026: { start: "06-21", end: "06-21" }, 2027: { start: "06-20", end: "06-20" }, 2028: { start: "06-18", end: "06-18" } } }, heroes: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1473163928189-364b2c4e1135?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1500622944204-b135684e99fd?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(0,40,104,0.8), rgba(20,60,120,0.7))", textColor: "#ffffff", tone: "festive", priority: 55 },
  // ── Rath Yatra (movable) ──
  { id: "rath-yatra", name: "Happy Rath Yatra!", greeting: "Celebrating the chariot festival of Lord Jagannath.", nativeGreeting: "ରଥଯାତ୍ରା", dates: { movable: { 2026: { start: "06-17", end: "06-17" }, 2027: { start: "06-27", end: "06-27" }, 2028: { start: "06-16", end: "06-16" } } }, heroes: [
      "https://images.unsplash.com/photo-1503803548695-c2a7b4a5b875?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1468581264429-2548ef9eb732?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,215,0,0.85), rgba(255,102,0,0.75))", textColor: "#ffffff", tone: "festive", priority: 65 },
  // ── Raksha Bandhan (movable) ──
  { id: "raksha-bandhan", name: "Happy Raksha Bandhan!", greeting: "Celebrating the beautiful bond between siblings.", nativeGreeting: "रक्षाबंधनाच्या शुभेच्छा", dates: { movable: { 2026: { start: "08-28", end: "08-28" }, 2027: { start: "08-17", end: "08-17" }, 2028: { start: "08-06", end: "08-06" } } }, heroes: [
      "https://images.unsplash.com/photo-1659907521212-8bbdfa688aa6?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1784286542139-b4904d8117b7?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1629649213060-4874f8f6bce3?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,105,180,0.85), rgba(255,215,0,0.7))", textColor: "#ffffff", tone: "festive", priority: 70 },
  // ── Janmashtami (movable) ──
  { id: "janmashtami", name: "Happy Janmashtami!", greeting: "Celebrating the birth of Lord Krishna.", nativeGreeting: "जन्माष्टमी की शुभकामनाएँ", dates: { movable: { 2026: { start: "08-14", end: "08-14" }, 2027: { start: "09-02", end: "09-02" }, 2028: { start: "08-22", end: "08-22" } } }, heroes: [
      "https://images.unsplash.com/photo-1641730259879-ad98e7db7bcb?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1631689644455-b570154363e2?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1655577480801-2781cb89d628?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(21,101,192,0.85), rgba(255,215,0,0.7))", textColor: "#ffffff", tone: "festive", priority: 75 },
  // ── Onam (movable) ──
  { id: "onam", name: "Happy Onam!", greeting: "May the spirit of Onam fill your heart with joy.", nativeGreeting: "ഓണാശംസകൾ", dates: { movable: { 2026: { start: "08-24", end: "08-24" }, 2027: { start: "09-05", end: "09-05" }, 2028: { start: "08-24", end: "08-24" } } }, heroes: [
      "https://images.unsplash.com/photo-1652961573558-fd8de8cf4e77?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1569502958480-f55a56559483?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1716714620140-9ed26b67e900?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,215,0,0.85), rgba(34,139,34,0.75))", textColor: "#1a1a1a", tone: "festive", priority: 70 },
  // ── Labor Day (1st Monday Sep — movable US) ──
  { id: "labor-day", name: "Happy Labor Day!", greeting: "Honoring American workers and the labor movement.", dates: { movable: { 2026: { start: "09-07", end: "09-07" }, 2027: { start: "09-06", end: "09-06" }, 2028: { start: "09-04", end: "09-04" } } }, heroes: [
      "https://images.unsplash.com/photo-1470753937643-efeb931202a9?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(0,40,104,0.85), rgba(191,10,48,0.75))", textColor: "#ffffff", tone: "festive", priority: 55 },
  // ── Navratri (movable) ──
  { id: "navratri", name: "Happy Navratri!", greeting: "Nine nights of devotion, dance, and celebration.", nativeGreeting: "नवरात्री की शुभकामनाएँ", dates: { movable: { 2026: { start: "10-11", end: "10-20" }, 2027: { start: "09-30", end: "10-09" }, 2028: { start: "09-20", end: "09-29" } } }, heroes: [
      "https://images.unsplash.com/photo-1645264090488-a019de493023?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1650709244890-cc35b30d8036?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1653794055695-4aad1194b889?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,23,68,0.8), rgba(213,0,249,0.7), rgba(0,230,118,0.6))", textColor: "#ffffff", tone: "festive", priority: 80 },
  // ── Durga Puja (movable) ──
  { id: "durga-puja", name: "Happy Durga Puja!", greeting: "Celebrating the triumph of good over evil.", nativeGreeting: "শুভ দুর্গাপূজা!", dates: { movable: { 2026: { start: "10-17", end: "10-21" }, 2027: { start: "10-06", end: "10-10" }, 2028: { start: "09-26", end: "09-30" } } }, heroes: [
      "https://images.unsplash.com/photo-1759463191632-90844233c9ea?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1728750752779-84c51771d3bc?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1725387307332-17e82fe39906?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(220,20,60,0.85), rgba(255,215,0,0.7))", textColor: "#ffffff", tone: "festive", priority: 85 },
  // ── Dussehra (movable) ──
  { id: "dussehra", name: "Happy Dussehra!", greeting: "Victory of good over evil — Jai Shri Ram!", nativeGreeting: "विजयादशमी की शुभकामनाएँ", dates: { movable: { 2026: { start: "10-20", end: "10-20" }, 2027: { start: "10-09", end: "10-09" }, 2028: { start: "09-29", end: "09-29" } } }, heroes: [
      "https://images.unsplash.com/photo-1444080748397-f442aa95c3e5?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,102,0,0.85), rgba(255,215,0,0.7))", textColor: "#ffffff", tone: "festive", priority: 80 },
  // ── Bhai Dooj (movable, 2 days after Diwali) ──
  { id: "bhai-dooj", name: "Happy Bhai Dooj!", greeting: "Celebrating the bond of brothers and sisters.", nativeGreeting: "भाई दूज की शुभकामनाएँ", dates: { movable: { 2026: { start: "11-11", end: "11-11" }, 2027: { start: "10-31", end: "10-31" }, 2028: { start: "10-20", end: "10-20" } } }, heroes: [
      "https://images.unsplash.com/photo-1546833998-f383db89237c?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1740841702009-1d78550fdc6b?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1605378229010-11aedbb01b24?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,105,180,0.85), rgba(255,215,0,0.7))", textColor: "#ffffff", tone: "festive", priority: 65 },
  // ── Guru Nanak Jayanti (movable) ──
  { id: "guru-nanak", name: "Guru Nanak Jayanti", greeting: "Celebrating the birth of Guru Nanak Dev Ji.", nativeGreeting: "ਗੁਰੂ ਨਾਨਕ ਜਯੰਤੀ", dates: { movable: { 2026: { start: "10-25", end: "10-25" }, 2027: { start: "11-05", end: "11-05" }, 2028: { start: "10-23", end: "10-23" } } }, heroes: [
      "https://images.unsplash.com/photo-1623059508779-2542c6e83753?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587899765642-3f8e3ea67852?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1609947017136-9daf32a5eb16?w=1600&h=900&fit=crop",
    ], gradient: "linear-gradient(135deg, rgba(255,215,0,0.85), rgba(255,165,0,0.75))", textColor: "#1a1a1a", tone: "festive", priority: 70 },
  // ── NYE Countdown (Dec 26-30) ──
  { id: "nye-countdown", name: "New Year is Almost Here!", greeting: "The countdown has begun — make it count!", dates: { fixed: { start: "12-26", end: "12-30" } }, heroes: [
      "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=1600&h=900&fit=crop",
      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1600&h=900&fit=crop",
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
