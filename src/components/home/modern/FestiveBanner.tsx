"use client";

import { useState, useEffect } from "react";

interface Festival {
  name: string;
  dateStart: string; // MM-DD
  dateEnd: string;   // MM-DD
  emoji: string;
  greeting: string;
  gradient: string;
  textColor?: string;
}

const FESTIVALS: Festival[] = [
  // ── Indian Festivals (2027 dates, adjust yearly for lunar calendar) ──
  { name: "New Year", dateStart: "01-01", dateEnd: "01-02", emoji: "🎆", greeting: "Happy New Year! नव वर्ष की शुभकामनाएँ", gradient: "linear-gradient(90deg, #1a1a2e, #16213e, #0f3460, #e94560)", textColor: "#fff" },
  { name: "Makar Sankranti", dateStart: "01-14", dateEnd: "01-15", emoji: "🪁", greeting: "Happy Sankranti! तिल गुड़ घ्या, गोड गोड बोला", gradient: "linear-gradient(90deg, #87CEEB, #FFD700, #FF8C00)", textColor: "#1a1a1a" },
  { name: "Republic Day", dateStart: "01-26", dateEnd: "01-26", emoji: "🇮🇳", greeting: "Happy Republic Day! गणतंत्र दिवस की शुभकामनाएँ", gradient: "linear-gradient(90deg, #FF9933, #FFFFFF, #138808)", textColor: "#1a1a1a" },
  { name: "Maha Shivaratri", dateStart: "02-26", dateEnd: "02-26", emoji: "🔱", greeting: "Har Har Mahadev! महाशिवरात्रि की शुभकामनाएँ", gradient: "linear-gradient(90deg, #1B1464, #3D1F8E, #6C3ECE)", textColor: "#fff" },
  { name: "Shivaji Jayanti", dateStart: "02-19", dateEnd: "02-19", emoji: "🚩", greeting: "छत्रपती शिवाजी महाराज की जय!", gradient: "linear-gradient(90deg, #FF6600, #FF9933, #FFD700)", textColor: "#1a1a1a" },
  { name: "Holi", dateStart: "03-14", dateEnd: "03-15", emoji: "🎨", greeting: "Happy Holi! होली की शुभकामनाएँ", gradient: "linear-gradient(90deg, #FF1744, #FF9100, #FFEA00, #00E676, #2979FF, #D500F9)", textColor: "#fff" },
  { name: "Gudi Padwa / Ugadi", dateStart: "03-30", dateEnd: "03-30", emoji: "🏮", greeting: "गुढी पाडव्याच्या शुभेच्छा! Happy Ugadi!", gradient: "linear-gradient(90deg, #FF9933, #FFD700, #FF6600)", textColor: "#1a1a1a" },
  { name: "Ram Navami", dateStart: "04-06", dateEnd: "04-06", emoji: "🏹", greeting: "जय श्री राम! Happy Ram Navami", gradient: "linear-gradient(90deg, #FF9933, #FFD700, #FF9933)", textColor: "#1a1a1a" },
  { name: "Baisakhi", dateStart: "04-13", dateEnd: "04-13", emoji: "🌾", greeting: "Happy Baisakhi! ਬੈਸਾਖੀ ਦੀਆਂ ਮੁਬਾਰਕਾਂ", gradient: "linear-gradient(90deg, #FFD700, #FFA500, #FF8C00)", textColor: "#1a1a1a" },
  { name: "Buddha Purnima", dateStart: "05-12", dateEnd: "05-12", emoji: "🪷", greeting: "Happy Buddha Purnima! बुद्ध पूर्णिमा", gradient: "linear-gradient(90deg, #E8D5B7, #F5E6CC, #FFFFFF)", textColor: "#5D4E37" },
  { name: "Rath Yatra", dateStart: "06-27", dateEnd: "06-27", emoji: "🛕", greeting: "Happy Rath Yatra! ରଥଯାତ୍ରା", gradient: "linear-gradient(90deg, #FFD700, #FF6600, #CC0000)", textColor: "#fff" },
  { name: "Raksha Bandhan", dateStart: "08-09", dateEnd: "08-09", emoji: "🧵", greeting: "Happy Raksha Bandhan! रक्षाबंधनाच्या शुभेच्छा", gradient: "linear-gradient(90deg, #FF69B4, #FFD700, #FF1493)", textColor: "#fff" },
  { name: "Independence Day", dateStart: "08-15", dateEnd: "08-15", emoji: "🇮🇳", greeting: "Happy Independence Day! स्वातंत्र्य दिनाच्या शुभेच्छा", gradient: "linear-gradient(90deg, #FF9933, #FFFFFF, #138808)", textColor: "#1a1a1a" },
  { name: "Janmashtami", dateStart: "08-16", dateEnd: "08-16", emoji: "🦚", greeting: "Happy Janmashtami! जन्माष्टमी की शुभकामनाएँ", gradient: "linear-gradient(90deg, #1565C0, #FFD700, #1565C0)", textColor: "#fff" },
  { name: "Ganesh Chaturthi", dateStart: "08-27", dateEnd: "09-06", emoji: "🐘", greeting: "गणपती बाप्पा मोरया! Happy Ganesh Chaturthi", gradient: "linear-gradient(90deg, #FF4500, #FF6347, #FFD700)", textColor: "#fff" },
  { name: "Onam", dateStart: "09-05", dateEnd: "09-05", emoji: "🌼", greeting: "Happy Onam! ഓണാശംസകൾ", gradient: "linear-gradient(90deg, #FFD700, #FF8C00, #228B22)", textColor: "#1a1a1a" },
  { name: "Navratri", dateStart: "09-22", dateEnd: "10-01", emoji: "💃", greeting: "Happy Navratri! नवरात्री की शुभकामनाएँ", gradient: "linear-gradient(90deg, #FF1744, #FF9100, #FFEA00, #00E676, #2979FF, #D500F9, #FF1744, #FF9100, #FFEA00)", textColor: "#fff" },
  { name: "Durga Puja", dateStart: "09-28", dateEnd: "10-02", emoji: "🙏", greeting: "শুভ দুর্গাপূজা! Happy Durga Puja", gradient: "linear-gradient(90deg, #DC143C, #FFD700, #DC143C)", textColor: "#fff" },
  { name: "Dussehra", dateStart: "10-02", dateEnd: "10-02", emoji: "🏹", greeting: "Happy Dussehra! विजयादशमी की शुभकामनाएँ", gradient: "linear-gradient(90deg, #FF6600, #FFD700, #FF3300)", textColor: "#fff" },
  { name: "Diwali", dateStart: "10-20", dateEnd: "10-24", emoji: "🪔", greeting: "Happy Diwali! शुभ दीपावली 🪔✨", gradient: "linear-gradient(90deg, #FF9933, #FFD700, #FF6600, #FFD700, #FF9933)", textColor: "#1a1a1a" },
  { name: "Guru Nanak Jayanti", dateStart: "11-05", dateEnd: "11-05", emoji: "🙏", greeting: "Happy Guru Nanak Jayanti! ਗੁਰੂ ਨਾਨਕ ਜਯੰਤੀ", gradient: "linear-gradient(90deg, #FFD700, #FFA500, #FFFFFF)", textColor: "#1a1a1a" },
  { name: "Christmas", dateStart: "12-24", dateEnd: "12-26", emoji: "🎄", greeting: "Merry Christmas! 🎄🎅", gradient: "linear-gradient(90deg, #c41e3a, #2d5a27, #c41e3a, #2d5a27)", textColor: "#fff" },
  { name: "New Year's Eve", dateStart: "12-31", dateEnd: "12-31", emoji: "🎊", greeting: "Happy New Year's Eve! 🥂🎆", gradient: "linear-gradient(90deg, #1a1a2e, #FFD700, #1a1a2e)", textColor: "#FFD700" },

  // ── US Holidays ──
  { name: "Valentine's Day", dateStart: "02-14", dateEnd: "02-14", emoji: "❤️", greeting: "Happy Valentine's Day!", gradient: "linear-gradient(90deg, #FF1744, #FF4081, #FF80AB)", textColor: "#fff" },
  { name: "Memorial Day", dateStart: "05-26", dateEnd: "05-26", emoji: "🇺🇸", greeting: "Honoring those who served 🇺🇸", gradient: "linear-gradient(90deg, #002868, #BF0A30, #002868)", textColor: "#fff" },
  { name: "US Independence Day", dateStart: "07-04", dateEnd: "07-04", emoji: "🇺🇸", greeting: "Happy 4th of July! 🇺🇸🎆", gradient: "linear-gradient(90deg, #BF0A30, #FFFFFF, #002868)", textColor: "#002868" },
  { name: "Halloween", dateStart: "10-31", dateEnd: "10-31", emoji: "🎃", greeting: "Happy Halloween! 🎃👻", gradient: "linear-gradient(90deg, #FF6600, #1a1a1a, #FF6600)", textColor: "#FF6600" },
  { name: "Thanksgiving", dateStart: "11-27", dateEnd: "11-27", emoji: "🦃", greeting: "Happy Thanksgiving! 🦃🍂", gradient: "linear-gradient(90deg, #8B4513, #D2691E, #FFD700, #D2691E, #8B4513)", textColor: "#fff" },
];

function getActiveFestivals(): Festival[] {
  const now = new Date();

  return FESTIVALS.filter((f) => {
    // Parse start/end into dates for the current year
    const year = now.getFullYear();
    const start = new Date(`${year}-${f.dateStart}T00:00:00`);
    const end = new Date(`${year}-${f.dateEnd}T23:59:59`);

    // Extend: 2 days before, 1 day after
    const extStart = new Date(start);
    extStart.setDate(extStart.getDate() - 2);
    const extEnd = new Date(end);
    extEnd.setDate(extEnd.getDate() + 1);

    return now >= extStart && now <= extEnd;
  });
}

const DISMISS_KEY = "jayoti_banner_dismissed";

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

  // Show all active festivals
  return (
    <div>
      {festivals.map((f) => (
        <div
          key={f.name}
          className="relative flex items-center justify-center gap-2 px-4 py-2.5 text-center text-[13px] font-[600]"
          style={{ background: f.gradient, color: f.textColor || "#fff" }}
        >
          <span className="text-[16px]">{f.emoji}</span>
          <span>{f.greeting}</span>
          <span className="text-[16px]">{f.emoji}</span>
          <button
            onClick={dismiss}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[16px] opacity-60 hover:opacity-100 transition-opacity"
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
