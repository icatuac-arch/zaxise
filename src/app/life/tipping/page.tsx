import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Tipping Guide for Indians in America",
  description: "When and how much to tip in America — restaurants, delivery, services, and situations where tipping is not expected.",
  alternates: { canonical: "/life/tipping" },
};

const TIPS = [
  { where: "Sit-down restaurant", amount: "15-20% of pre-tax bill", note: "18-20% is standard for good service. 15% is acceptable minimum. Tip on pre-tax amount." },
  { where: "Takeout / counter service", amount: "$1-2 or 10%", note: "Not required but appreciated. Tip jar at counter — optional." },
  { where: "Food delivery (DoorDash, Uber Eats)", amount: "15-20% or $3-5 minimum", note: "Drivers rely on tips. Tip more in bad weather or for large orders." },
  { where: "Coffee shop / cafe", amount: "$1 per drink or round up", note: "Optional. Tip jars are common. No pressure." },
  { where: "Uber / Lyft", amount: "15-20% or $2-5", note: "In-app tipping. Not required but drivers appreciate it." },
  { where: "Taxi", amount: "15-20% of fare", note: "Standard practice. Round up at minimum." },
  { where: "Hotel housekeeping", amount: "$2-5 per night", note: "Leave on pillow or desk daily (different staff may clean each day)." },
  { where: "Hotel bellhop", amount: "$1-2 per bag", note: "When they carry your luggage to the room." },
  { where: "Valet parking", amount: "$2-5", note: "When they return your car (not when you drop it off)." },
  { where: "Barber / hair salon", amount: "15-20%", note: "Standard for the stylist. Shampoo person: $2-5 separately." },
  { where: "Spa / massage", amount: "15-20%", note: "Similar to restaurant tipping." },
  { where: "Movers", amount: "$20-50 per mover", note: "For a full day move. Cash is best." },
  { where: "Grocery delivery (Instacart)", amount: "10-15% or $5 minimum", note: "Shoppers rely on tips, especially for large orders." },
];

const NO_TIP = [
  "Fast food counters (McDonald's, Subway, etc.)",
  "Retail stores and shopping",
  "Doctors, dentists, and healthcare professionals",
  "Government employees (DMV, post office)",
  "Gas station attendants (in states with attendant service)",
  "Airlines (flight attendants)",
  "Professional services (lawyers, accountants)",
];

export default function TippingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Tipping in America
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Tipping is culturally expected in the US. Here is exactly when and how much.
      </p>

      <div className="mt-6 rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <h3 className="text-[15px] font-[650] mb-1">Why tipping matters here</h3>
        <p className="text-[14px]" style={{ color: "var(--muted)" }}>
          In the US, many service workers earn a lower base wage and depend on tips as a significant part of their income.
          Not tipping is considered rude and can affect the service you receive in the future.
          This is different from India where service charge is often included.
        </p>
      </div>

      <h2 className="mt-8 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>When to tip</h2>
      <div className="rounded-[18px] border overflow-hidden" style={{ borderColor: "var(--line)" }}>
        {TIPS.map((t, i) => (
          <div key={t.where} className="px-5 py-3.5" style={{ borderTop: i > 0 ? "1px solid var(--line)" : undefined }}>
            <div className="flex items-start justify-between gap-3">
              <span className="text-[14px] font-[650]">{t.where}</span>
              <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-[700]"
                style={{ background: "var(--tint)", color: "var(--primary)" }}>{t.amount}</span>
            </div>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{t.note}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>When NOT to tip</h2>
      <div className="rounded-[18px] border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <ul className="space-y-2">
          {NO_TIP.map((item) => (
            <li key={item} className="flex items-center gap-2 text-[14px]">
              <span className="text-[14px]" style={{ color: "var(--muted)" }}>✕</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 rounded-[14px] border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h3 className="text-[14px] font-[650] mb-1">Pro tip</h3>
        <p className="text-[13px]" style={{ color: "var(--muted)" }}>
          Use the Jayoti tip calculator for quick math:{" "}
          <Link href="/calc/tip" className="font-[600]" style={{ color: "var(--primary)" }}>Tip Calculator →</Link>
        </p>
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Tipping norms are cultural guidelines, not legal requirements (except where automatic gratuity is added for large groups).
        Amounts shown are general US standards as of 2026.
      </p>
    </div>
  );
}
