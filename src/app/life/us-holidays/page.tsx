import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "US Federal Holidays | Life in America",
  description: "All 11 US federal holidays with 2027 dates, what closes, shopping deals, and tips for Indian families.",
  alternates: { canonical: "/life/us-holidays" },
};

const HOLIDAYS = [
  { date: "Jan 1 (Fri)", name: "New Year's Day", meaning: "Celebrates the start of the new calendar year.", closed: "Banks, post offices, government offices, schools. Most retail opens late.", indian: "Many Indian families host New Year's Eve parties. Good time to connect with community." },
  { date: "Jan 18 (Mon)", name: "Martin Luther King Jr. Day", meaning: "Honors the civil rights leader Dr. Martin Luther King Jr. and his legacy of equality.", closed: "Banks, post offices, government offices, schools. Most retail open.", indian: "A day to learn about American civil rights history. Many community service events." },
  { date: "Feb 15 (Mon)", name: "Presidents' Day", meaning: "Honors all US presidents, originally celebrating Washington and Lincoln's birthdays.", closed: "Banks, post offices, government offices. Schools vary by district.", indian: "Major sales on mattresses, appliances, and furniture — good time to buy big items." },
  { date: "May 31 (Mon)", name: "Memorial Day", meaning: "Honors military members who died serving the country. Marks the unofficial start of summer.", closed: "Banks, post offices, government offices, schools. Retail has big sales.", indian: "Outdoor BBQ culture kicks off. Great sales on summer clothing, grills, and outdoor furniture." },
  { date: "Jun 19 (Sat)", name: "Juneteenth", meaning: "Celebrates the end of slavery in the United States (June 19, 1865).", closed: "Federal offices, banks. Many private employers give the day off. Retail mostly open.", indian: "A newer federal holiday (since 2021). Good opportunity to learn about African American history." },
  { date: "Jul 4 (Sun)", name: "Independence Day", meaning: "Celebrates the adoption of the Declaration of Independence in 1776.", closed: "Banks, post offices, government offices. Many retail stores close early. Jul 5 may be observed.", indian: "Fireworks displays, parades, and BBQs everywhere. Many Indian families host cookouts. Desi-American identity celebrations." },
  { date: "Sep 6 (Mon)", name: "Labor Day", meaning: "Honors American workers and the labor movement. Marks the unofficial end of summer.", closed: "Banks, post offices, government offices, schools. Big retail sales.", indian: "Back-to-school shopping deals. End-of-summer sales on clothing and electronics." },
  { date: "Oct 11 (Mon)", name: "Columbus Day / Indigenous Peoples' Day", meaning: "Historically honors Columbus's arrival in the Americas. Many cities now celebrate Indigenous Peoples' Day instead.", closed: "Federal offices, banks. Schools and most retail open. Not widely observed privately.", indian: "Not commonly a day off for private sector employees. Some states do not observe it." },
  { date: "Nov 11 (Thu)", name: "Veterans Day", meaning: "Honors all military veterans who have served in the US armed forces.", closed: "Banks, post offices, government offices. Schools vary. Retail open with sales.", indian: "Many restaurants and stores offer discounts to veterans. A day to appreciate military service." },
  { date: "Nov 25 (Thu)", name: "Thanksgiving", meaning: "A day of giving thanks, traditionally with a large family meal. Rooted in early colonial harvest celebrations.", closed: "Banks, post offices, government offices, schools. Many retail stores closed Thu, open Fri.", indian: "One of the biggest American holidays. Many Indian families host Thanksgiving dinners with Indian-American fusion food. Black Friday shopping the next day." },
  { date: "Dec 25 (Sat)", name: "Christmas Day", meaning: "Celebrates the birth of Jesus Christ. Widely observed as a cultural and religious holiday.", closed: "Almost everything closed — banks, post offices, government, most retail, many restaurants.", indian: "Even non-Christian families often exchange gifts and enjoy the festive atmosphere. Dec 26 may be observed." },
];

export default function USHolidaysPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        US Federal Holidays
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        All 11 federal holidays with 2027 dates, what closes, and what it means for Indian families.
      </p>

      <div className="mt-6 rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <h3 className="text-[15px] font-[650] mb-1">Why this matters</h3>
        <p className="text-[14px]" style={{ color: "var(--muted)" }}>
          Federal holidays affect banks, post offices, government services, and schools.
          Knowing when they fall helps you plan errands, travel, and take advantage of sales.
          Most private employers give 6-10 of these as paid days off.
        </p>
      </div>

      <h2 className="mt-8 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>2027 Holiday Calendar</h2>
      <div className="space-y-4">
        {HOLIDAYS.map((h) => (
          <div key={h.name} className="rounded-[14px] border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <h3 className="text-[15px] font-[650]" style={{ color: "var(--ink)" }}>{h.name}</h3>
              <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-[700]"
                style={{ background: "var(--tint)", color: "var(--primary)" }}>{h.date}</span>
            </div>
            <p className="mt-2 text-[14px]" style={{ color: "var(--muted)" }}>{h.meaning}</p>
            <div className="mt-3 flex flex-col gap-1.5">
              <p className="text-[13px]"><span className="font-[600]">What closes:</span>{" "}
                <span style={{ color: "var(--muted)" }}>{h.closed}</span></p>
              <p className="text-[13px]"><span className="font-[600]">For Indian families:</span>{" "}
                <span style={{ color: "var(--muted)" }}>{h.indian}</span></p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Paid Time Off (PTO) Culture</h2>
      <div className="rounded-[18px] border p-5" style={{ borderColor: "var(--line)" }}>
        <div className="space-y-4">
          <div>
            <h3 className="text-[14px] font-[650] mb-1">How many days is typical?</h3>
            <p className="text-[14px]" style={{ color: "var(--muted)" }}>
              Most full-time jobs offer 10-15 days of PTO per year plus federal holidays.
              Senior roles and tech companies often offer 15-25 days or unlimited PTO.
              Entry-level positions may start with 10 days. PTO usually increases with tenure.
            </p>
          </div>
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: "12px" }}>
            <h3 className="text-[14px] font-[650] mb-1">How to negotiate PTO</h3>
            <p className="text-[14px]" style={{ color: "var(--muted)" }}>
              PTO is negotiable, especially at the offer stage. If the base salary is firm, ask for extra vacation days.
              Many Indian employees need time off for trips to India — ask about carrying over unused days or unpaid leave policies.
              Some companies allow you to buy extra PTO days through payroll deductions.
            </p>
          </div>
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: "12px" }}>
            <h3 className="text-[14px] font-[650] mb-1">Sick days vs PTO</h3>
            <p className="text-[14px]" style={{ color: "var(--muted)" }}>
              Some companies have separate sick days (5-10 per year). Others combine everything into one PTO bucket.
              Many states now require employers to provide paid sick leave. Check your state's laws.
            </p>
          </div>
        </div>
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Practical Tips</h2>
      <div className="rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <ul className="space-y-3">
          <li className="text-[14px]">
            <span className="font-[650]">Schools close</span>{" "}
            <span style={{ color: "var(--muted)" }}>— on all federal holidays plus additional days (spring break, winter break). Check your school district's calendar in August.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Banks close</span>{" "}
            <span style={{ color: "var(--muted)" }}>— on every federal holiday. ATMs and online banking still work. Plan wire transfers and check deposits around these dates.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Mail stops</span>{" "}
            <span style={{ color: "var(--muted)" }}>— USPS does not deliver on federal holidays. UPS and FedEx have modified schedules. Plan important shipments accordingly.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Best shopping deals</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Presidents' Day (mattresses, furniture), Memorial Day (appliances, outdoor), Labor Day (back-to-school, summer clearance), Black Friday/Thanksgiving (electronics, everything), Christmas/post-Christmas (clearance sales).</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Travel peaks</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Thanksgiving, Christmas, Memorial Day, and July 4th are the busiest travel weekends. Book flights 2-3 months ahead. Avoid driving during peak hours on these weekends.</span>
          </li>
        </ul>
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Dates shown are for 2027. Some holidays fall on fixed dates while others are observed on specific Mondays.
        When a holiday falls on Saturday, the preceding Friday is usually observed; when on Sunday, the following Monday.
      </p>
    </div>
  );
}
