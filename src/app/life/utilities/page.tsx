import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Setting Up Utilities | Life in America",
  description: "How to set up electricity, internet, gas, water, and other utilities in your new US home.",
  alternates: { canonical: "/life/utilities" },
};

const UTILITIES = [
  {
    name: "Electricity",
    icon: "⚡",
    how: "Contact the local electric company (varies by area). Some states let you choose your provider.",
    cost: "$80-$200/month depending on location, AC usage, and apartment size",
    tips: ["Set up auto-pay to avoid late fees", "LED bulbs and smart thermostats save significantly", "Compare providers if your state has energy choice"],
  },
  {
    name: "Internet",
    icon: "📡",
    how: "Choose a provider (Comcast/Xfinity, AT&T, Verizon, Spectrum, Google Fiber where available).",
    cost: "$40-$80/month for 100-300 Mbps",
    tips: ["Own your modem/router to avoid $10-15/month rental fee", "Negotiate — call and ask for new customer pricing", "Check if your apartment has fiber optic availability"],
  },
  {
    name: "Natural Gas",
    icon: "🔥",
    how: "Usually one provider per area. Contact the local gas utility.",
    cost: "$30-$100/month (higher in winter for heating)",
    tips: ["Some apartments include gas in rent — ask before signing", "Gas is used for heating, stove, and hot water in many areas"],
  },
  {
    name: "Water & Sewer",
    icon: "💧",
    how: "Usually managed by the city/county. Often included in rent for apartments.",
    cost: "$30-$60/month if separate",
    tips: ["Often bundled with trash collection", "Many apartments include this in rent"],
  },
  {
    name: "Trash & Recycling",
    icon: "🗑️",
    how: "City-managed in most areas. Apartments usually include this.",
    cost: "$15-$30/month if separate",
    tips: ["Learn your area's recycling rules — they vary significantly", "Large item disposal often requires scheduling"],
  },
  {
    name: "Cell Phone",
    icon: "📱",
    how: "Choose a carrier: T-Mobile, AT&T, Verizon (major); Mint Mobile, Cricket, Visible (budget).",
    cost: "$25-$80/month per line",
    tips: ["Prepaid plans are great for newcomers (no credit check)", "Mint Mobile and Visible offer excellent value", "Family plans are much cheaper per line"],
  },
];

export default function UtilitiesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Setting up utilities
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Electricity, internet, gas, water, phone — what to set up and how much it costs.
      </p>

      <div className="mt-6 rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <h3 className="text-[15px] font-[650] mb-1">Total monthly utility budget</h3>
        <p className="text-[14px]" style={{ color: "var(--muted)" }}>
          Plan for $200-$400/month total for a 1-2 bedroom apartment (electricity + internet + gas + phone).
          Some apartments include water, trash, and sometimes gas in rent.
        </p>
      </div>

      <div className="mt-8 space-y-5">
        {UTILITIES.map((u) => (
          <section key={u.name} className="rounded-[18px] border p-5"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-[24px]">{u.icon}</span>
              <h2 className="text-[18px] font-[650]">{u.name}</h2>
            </div>
            <p className="text-[14px]" style={{ color: "var(--muted)" }}>{u.how}</p>
            <div className="mt-2 rounded-lg px-3 py-1.5 inline-block text-[13px] font-[600]"
              style={{ background: "var(--tint)", color: "var(--primary)" }}>
              {u.cost}
            </div>
            <ul className="mt-3 space-y-1">
              {u.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-[13px]">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--primary)" }} />
                  {tip}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Costs are approximate and vary by location, usage, and provider. Jayoti does not endorse specific providers.
      </p>
    </div>
  );
}
