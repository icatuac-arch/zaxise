import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Indian Grocery Stores in America | Near Me | Jayoti",
  description: "Find Indian grocery stores near you — Patel Brothers, India Bazaar, local shops, and online alternatives.",
};

const CHAINS = [
  { name: "Patel Brothers", locations: "50+ stores in 20 states", url: "https://www.patelbros.com/", desc: "Largest Indian grocery chain in the US. Fresh produce, spices, frozen items, snacks, and sweets." },
  { name: "India Bazaar", locations: "Texas, Georgia", url: "https://www.indiabazaar.com/", desc: "Large-format Indian supermarkets with hot food counter, bakery, and wide selection." },
  { name: "Apna Bazaar", locations: "New Jersey, New York", desc: "Popular in the Northeast. Good selection of regional Indian products." },
  { name: "Subzi Mandi", locations: "Multiple states", desc: "Known for fresh vegetables and competitive prices on staples." },
  { name: "Raja Foods / Swad", locations: "Available in mainstream stores", url: "https://rajafoods.com/", desc: "Find Swad and Raja brand Indian products at Walmart, Kroger, and other mainstream stores." },
];

const ONLINE = [
  { name: "Amazon", desc: "Surprisingly good selection of Indian groceries with Prime delivery", url: "https://www.amazon.com/" },
  { name: "Quicklly", desc: "Indian grocery delivery in select metros", url: "https://www.quicklly.com/" },
  { name: "iShopIndian", desc: "Online Indian grocery store with nationwide shipping", url: "https://www.ishopindian.com/" },
  { name: "Walmart", desc: "Growing Indian food section — spices, lentils, rice, frozen items", url: "https://www.walmart.com/" },
];

const ESSENTIALS = [
  "Basmati rice (5kg/10kg bags)", "Toor dal, moong dal, chana dal", "Atta (wheat flour) for rotis",
  "Spice box: turmeric, cumin, coriander, red chili, garam masala", "Mustard oil / coconut oil / ghee",
  "Papad, pickle (achar), chutney", "Tea (Brooke Bond, Wagh Bakri, Tata Gold)",
  "Frozen samosas, parathas, idli batter", "Maggi noodles", "Haldiram's / Bikaji snacks",
];

export default function GroceriesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/near-me" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Near Me
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Indian grocery stores
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Find Indian groceries near you — chains, local shops, and online options.
      </p>

      <h2 className="mt-8 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Major chains</h2>
      <div className="space-y-3">
        {CHAINS.map((c) => (
          <div key={c.name} className="rounded-[14px] border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[17px] font-[650]">{c.name}</h3>
                <p className="text-[12px] mt-0.5" style={{ color: "var(--primary)" }}>{c.locations}</p>
              </div>
              {c.url && (
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-[12px] font-[600]" style={{ color: "var(--primary)" }}>
                  Website ↗
                </a>
              )}
            </div>
            <p className="mt-2 text-[14px]" style={{ color: "var(--muted)" }}>{c.desc}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Online options</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {ONLINE.map((o) => (
          <a key={o.name} href={o.url} target="_blank" rel="noopener noreferrer"
            className="rounded-[14px] border p-4 transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <h3 className="text-[15px] font-[650]">{o.name} <span style={{ color: "var(--primary)" }}>↗</span></h3>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{o.desc}</p>
          </a>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Indian pantry essentials</h2>
      <div className="rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <div className="grid gap-2 sm:grid-cols-2">
          {ESSENTIALS.map((e) => (
            <div key={e} className="flex items-center gap-2 text-[14px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--primary)" }} />
              {e}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-[14px] border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h3 className="text-[14px] font-[650] mb-1">Pro tip</h3>
        <p className="text-[13px]" style={{ color: "var(--muted)" }}>
          Buy spices in bulk from Indian stores — they are significantly cheaper than mainstream grocery stores.
          A full spice box from Patel Brothers costs about the same as one small jar from a regular supermarket.
        </p>
      </div>

      <p className="mt-6 text-[12px]" style={{ color: "var(--muted)" }}>
        Store availability varies by location. Jayoti does not endorse specific stores.
      </p>
    </div>
  );
}
