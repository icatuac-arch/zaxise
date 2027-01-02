"use client";

import Link from "next/link";
import { useState } from "react";

const FESTIVALS = [
  {
    name: "Makar Sankranti",
    date: "Jan 14",
    month: 1,
    description: "Harvest festival marking the sun's transition into Capricorn. Celebrated with kite flying, til-gul sweets, and bonfires.",
    regional: "Pan-India — Pongal (Tamil Nadu), Lohri (Punjab), Bihu (Assam), Uttarayan (Gujarat)",
    inAmerica: "Community kite festivals, temple celebrations, potluck gatherings with traditional sweets.",
  },
  {
    name: "Republic Day",
    date: "Jan 26",
    month: 1,
    description: "India's constitution came into effect on this day in 1950. Marked by the iconic parade in New Delhi.",
    regional: "National — celebrated across all states",
    inAmerica: "Indian consulate flag-hoisting ceremonies, community cultural programs, school presentations.",
  },
  {
    name: "Holi",
    date: "Mar 22",
    month: 3,
    description: "Festival of colors celebrating spring, the victory of good over evil, and the legend of Prahlad and Holika.",
    regional: "Pan-India — Lathmar Holi (Barsana), Dol Jatra (Bengal), Rang Panchami (Maharashtra)",
    inAmerica: "Large outdoor color-throwing events in parks, temple celebrations, Bollywood music parties.",
  },
  {
    name: "Ugadi / Gudi Padwa",
    date: "Apr 7",
    month: 4,
    description: "New Year for Deccan and Maharashtrian communities. Celebrated with neem-jaggery eating and rangoli.",
    regional: "Ugadi (Andhra, Telangana, Karnataka), Gudi Padwa (Maharashtra)",
    inAmerica: "Telugu and Marathi community gatherings, temple poojas, traditional New Year meals.",
  },
  {
    name: "Baisakhi",
    date: "Apr 14",
    month: 4,
    description: "Punjabi harvest festival and Sikh New Year. Marks the founding of the Khalsa by Guru Gobind Singh in 1699.",
    regional: "Punjab, Haryana — Sikh and Punjabi communities",
    inAmerica: "Gurdwara celebrations, Nagar Kirtan processions, bhangra events, langar (community meal).",
  },
  {
    name: "Ram Navami",
    date: "Apr 15",
    month: 4,
    description: "Celebrates the birth of Lord Rama. Observed with fasting, temple visits, and readings of the Ramayana.",
    regional: "Pan-India — especially prominent in Ayodhya, Bihar, and South India",
    inAmerica: "Hindu temple celebrations, bhajan sessions, community feasts.",
  },
  {
    name: "Buddha Purnima",
    date: "May 20",
    month: 5,
    description: "Celebrates the birth, enlightenment, and death of Gautama Buddha on the same full moon day.",
    regional: "Pan-India — especially Maharashtra, Sikkim, Ladakh, Bihar (Bodh Gaya)",
    inAmerica: "Buddhist temple ceremonies, meditation retreats, community dharma talks.",
  },
  {
    name: "Rath Yatra",
    date: "Jul 5",
    month: 7,
    description: "Grand chariot procession of Lord Jagannath, originating from Puri, Odisha. One of the oldest festivals in India.",
    regional: "Odisha (Puri) — also celebrated in Gujarat and Bengal",
    inAmerica: "ISKCON temple chariot processions, community prasadam distribution, cultural programs.",
  },
  {
    name: "Independence Day",
    date: "Aug 15",
    month: 8,
    description: "India gained independence from British rule in 1947. Marked by flag hoisting and patriotic celebrations.",
    regional: "National — celebrated across all states",
    inAmerica: "Indian consulate ceremonies, community flag hoisting, cultural performances, parade floats.",
  },
  {
    name: "Raksha Bandhan",
    date: "Aug 17",
    month: 8,
    description: "Celebrates the bond between siblings. Sisters tie a rakhi on brothers' wrists as a symbol of protection.",
    regional: "Pan-India — especially North India, Gujarat, Rajasthan",
    inAmerica: "Family gatherings, mailing rakhis from India, community events at temples and cultural centers.",
  },
  {
    name: "Janmashtami",
    date: "Aug 25",
    month: 8,
    description: "Celebrates the birth of Lord Krishna. Marked by midnight celebrations, fasting, and dahi handi.",
    regional: "Pan-India — Mathura, Vrindavan, Mumbai (dahi handi), South India (Gokulashtami)",
    inAmerica: "ISKCON and Hindu temple midnight celebrations, dahi handi competitions, children's events.",
  },
  {
    name: "Ganesh Chaturthi",
    date: "Sep 4",
    month: 9,
    description: "Ten-day festival honoring Lord Ganesha, beginning with installing clay idols and ending with immersion.",
    regional: "Maharashtra, Goa, Karnataka, Andhra Pradesh, Telangana",
    inAmerica: "Community Ganesh installations, eco-friendly immersion events, cultural programs.",
  },
  {
    name: "Onam",
    date: "Sep 12",
    month: 9,
    description: "Kerala's harvest festival celebrating the return of King Mahabali. Known for Onasadya (feast) and boat races.",
    regional: "Kerala — Malayali communities",
    inAmerica: "Malayali association events, Onasadya community feasts, Thiruvathira dance, boat race viewings.",
  },
  {
    name: "Navratri",
    date: "Sep 30",
    month: 10,
    description: "Nine nights celebrating Goddess Durga. Fasting, garba and dandiya raas dancing, and daily poojas.",
    regional: "Pan-India — Garba (Gujarat), Durga Puja (Bengal), Golu (South India)",
    inAmerica: "Large garba-dandiya nights at convention centers, Durga Puja pandals, Golu displays at homes.",
  },
  {
    name: "Dussehra",
    date: "Oct 9",
    month: 10,
    description: "Victory of Rama over Ravana and Durga over Mahishasura. Marks the end of Navratri with Ravan effigy burning.",
    regional: "Pan-India — Mysuru Dasara, Kullu Dussehra, Ramlila (North India)",
    inAmerica: "Community Ramlila performances, Ravan effigy events, temple celebrations.",
  },
  {
    name: "Diwali",
    date: "Oct 29",
    month: 10,
    description: "Festival of lights celebrating the return of Rama to Ayodhya. Five-day celebration with diyas, fireworks, sweets, and prayers to Lakshmi.",
    regional: "Pan-India — the most widely celebrated Indian festival worldwide",
    inAmerica: "Now recognized at the White House. Community fireworks, melas, diya lighting, office celebrations. Many cities host official Diwali events.",
  },
  {
    name: "Bhai Dooj",
    date: "Oct 31",
    month: 10,
    description: "Sisters pray for their brothers' long life and prosperity, two days after Diwali. Similar to Raksha Bandhan.",
    regional: "Pan-India — Bhai Phota (Bengal), Bhai Tika (Nepal)",
    inAmerica: "Family gatherings, often combined with extended Diwali celebrations.",
  },
  {
    name: "Guru Nanak Jayanti",
    date: "Nov 14",
    month: 11,
    description: "Birth anniversary of Guru Nanak Dev Ji, founder of Sikhism. Marked with Prabhat Pheris and langar.",
    regional: "Punjab, nationwide Sikh communities",
    inAmerica: "Gurdwara celebrations, Nagar Kirtan processions, langar (open community meals).",
  },
  {
    name: "Christmas",
    date: "Dec 25",
    month: 12,
    description: "Celebrates the birth of Jesus Christ. India has a vibrant Christian community, especially in Goa, Kerala, and the Northeast.",
    regional: "Pan-India — Goa, Kerala, Meghalaya, Nagaland, Mizoram",
    inAmerica: "Indian-Christian community gatherings, church services, blending Indian and American Christmas traditions.",
  },
];

const MONTHS = [
  { value: 0, label: "All months" },
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

export default function FestivalsPage() {
  const [month, setMonth] = useState(0);
  const filtered = month === 0 ? FESTIVALS : FESTIVALS.filter((f) => f.month === month);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Indian festival calendar
      </h1>
      <p className="mt-2 text-[16px]" style={{ color: "var(--muted)" }}>
        Major Indian festivals in 2027 — approximate dates, regional significance, and how they are celebrated in America.
      </p>

      {/* Month filter */}
      <div className="mt-6 flex flex-wrap gap-2">
        {MONTHS.map((m) => (
          <button
            key={m.value}
            onClick={() => setMonth(m.value)}
            className="rounded-full px-3 py-1.5 text-[13px] font-[600] transition-colors"
            style={{
              background: month === m.value ? "var(--primary)" : "var(--tint)",
              color: month === m.value ? "#fff" : "var(--muted)",
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Festival cards */}
      <h2 className="sr-only">Festival details</h2>
      <div className="mt-6 space-y-3">
        {filtered.map((f) => (
          <div key={f.name} className="rounded-[14px] border p-5"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-start gap-4">
              <div
                className="shrink-0 rounded-[10px] px-3 py-2 text-center"
                style={{ background: "var(--primary)", minWidth: 64 }}
              >
                <div className="text-[11px] font-[700] uppercase text-white leading-tight">
                  {f.date.split(" ")[0]}
                </div>
                <div className="text-[20px] font-[800] text-white leading-tight">
                  {f.date.split(" ")[1]}
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-[17px] font-[700]" style={{ color: "var(--ink)" }}>{f.name}</h3>
                <p className="mt-1 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>{f.description}</p>
                <div className="mt-3 space-y-1 text-[13px]">
                  <p style={{ color: "var(--ink)" }}>
                    <span className="font-[650]">Regional:</span>{" "}
                    <span style={{ color: "var(--muted)" }}>{f.regional}</span>
                  </p>
                  <p style={{ color: "var(--ink)" }}>
                    <span className="font-[650]">In America:</span>{" "}
                    <span style={{ color: "var(--muted)" }}>{f.inAmerica}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center py-8 text-[14px]" style={{ color: "var(--muted)" }}>
            No festivals in this month.
          </p>
        )}
      </div>

      {/* Note */}
      <div className="mt-8 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[13px]" style={{ color: "var(--muted)" }}>
          Dates are approximate and may vary by region, lunar calendar, and local community. Some festivals follow the Hindu
          lunar calendar (Panchang) and shift by a few days each year. Check with your local temple or community organization
          for confirmed dates and events in your area.
        </p>
      </div>
    </div>
  );
}
