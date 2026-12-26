import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Shopping in America | Life in America",
  description: "Complete shopping guide for Indians new to America — retailers, deals, return policies, sales tax, and where to buy Indian clothes and gold.",
  alternates: { canonical: "/life/shopping" },
};

const MAJOR_RETAILERS = [
  { name: "Walmart", desc: "Largest retailer in the US. Groceries, clothing, electronics, home goods. Lowest everyday prices. Available everywhere.", tip: "Walmart+ membership ($12.95/mo) gives free delivery and fuel discounts." },
  { name: "Target", desc: "Similar to Walmart but slightly more upscale. Great for home decor, clothing, and groceries. Clean, well-organized stores.", tip: "Target Circle (free) gives 5% off with Target debit/credit card." },
  { name: "Costco", desc: "Wholesale club requiring membership ($65/yr or $130 Executive). Buy in bulk at significant savings. Groceries, electronics, clothing, gas.", tip: "Executive membership gives 2% cashback. Costco Kirkland brand is excellent quality at low prices. Great for Indian pantry staples in bulk." },
  { name: "Amazon", desc: "The go-to for online shopping. Fast delivery, huge selection, easy returns.", tip: "Prime membership ($14.99/mo) gives free 1-2 day delivery, Prime Video, and access to Prime Day deals." },
];

const DISCOUNT_STORES = [
  { name: "TJ Maxx", what: "Designer and brand-name clothing, shoes, home goods at 20-60% off retail prices." },
  { name: "Marshalls", what: "Sister store to TJ Maxx. Similar discounted brand-name clothing and home decor." },
  { name: "Ross Dress for Less", what: "Deep discounts on clothing and home goods. More hit-or-miss but great finds." },
  { name: "Burlington", what: "Coats, clothing, and home goods at discount prices. Good outerwear selection." },
  { name: "Outlet malls", what: "Collections of brand stores (Nike, Gap, Coach, etc.) selling past-season items at 30-70% off. Search for 'Premium Outlets' near you." },
  { name: "Dollar Tree / Dollar General", what: "Everything $1.25 or under (Dollar Tree). Good for party supplies, cleaning supplies, and basics." },
];

const BEST_TIMES = [
  { when: "Black Friday (day after Thanksgiving)", deals: "The biggest shopping event of the year. Electronics, clothing, everything. Many stores open early or at midnight. Online deals start Thanksgiving Day.", months: "Late November" },
  { when: "Cyber Monday", deals: "Online-only deals the Monday after Thanksgiving. Great for electronics and tech.", months: "Late November" },
  { when: "Amazon Prime Day", deals: "48-hour sale exclusive to Prime members. Electronics, home goods, Amazon devices at steep discounts.", months: "July" },
  { when: "Memorial Day sales", deals: "Major appliance, mattress, and furniture sales. Also outdoor and patio furniture.", months: "Late May" },
  { when: "Labor Day sales", deals: "Back-to-school deals. Summer clothing clearance. Mattress and appliance sales.", months: "Early September" },
  { when: "Back-to-school", deals: "School supplies, laptops, clothing for kids. Many states have sales tax holidays for school items.", months: "July – August" },
  { when: "Post-Christmas clearance", deals: "Stores clear holiday inventory at 50-75% off. Great for decorations, winter clothing, and gifts for next year.", months: "Dec 26 – January" },
];

const NO_SALES_TAX_STATES = [
  "Alaska", "Delaware", "Montana", "New Hampshire", "Oregon",
];

export default function ShoppingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Shopping in America
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        A complete guide for Indians new to America — where to shop, when to get deals, and what to know.
      </p>

      <h2 className="mt-8 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Major Retailers</h2>
      <div className="space-y-4">
        {MAJOR_RETAILERS.map((r) => (
          <div key={r.name} className="rounded-[14px] border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <h3 className="text-[15px] font-[650]" style={{ color: "var(--ink)" }}>{r.name}</h3>
            <p className="mt-1.5 text-[14px]" style={{ color: "var(--muted)" }}>{r.desc}</p>
            <p className="mt-2 text-[13px]"><span className="font-[600]" style={{ color: "var(--primary)" }}>Tip:</span>{" "}
              <span style={{ color: "var(--muted)" }}>{r.tip}</span></p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Outlet Malls and Discount Stores</h2>
      <div className="rounded-[18px] border overflow-hidden" style={{ borderColor: "var(--line)" }}>
        {DISCOUNT_STORES.map((s, i) => (
          <div key={s.name} className="px-5 py-3.5" style={{ borderTop: i > 0 ? "1px solid var(--line)" : undefined }}>
            <span className="text-[14px] font-[650]">{s.name}</span>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{s.what}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Best Times to Shop</h2>
      <div className="space-y-3">
        {BEST_TIMES.map((t) => (
          <div key={t.when} className="rounded-[14px] border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <h3 className="text-[14px] font-[650]" style={{ color: "var(--ink)" }}>{t.when}</h3>
              <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-[700]"
                style={{ background: "var(--tint)", color: "var(--primary)" }}>{t.months}</span>
            </div>
            <p className="mt-1.5 text-[13px]" style={{ color: "var(--muted)" }}>{t.deals}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Return Policies</h2>
      <div className="rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[14px] mb-3" style={{ color: "var(--muted)" }}>
          American return policies are very generous compared to India. Most stores allow returns within 30-90 days with a receipt, no questions asked.
        </p>
        <ul className="space-y-2">
          <li className="text-[14px]">
            <span className="font-[650]">Walmart</span>{" "}
            <span style={{ color: "var(--muted)" }}>— 90 days for most items. Electronics 30 days.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Target</span>{" "}
            <span style={{ color: "var(--muted)" }}>— 90 days for most items. Target-owned brands get 1 year.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Costco</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Unlimited for most items (yes, really). Electronics 90 days.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Amazon</span>{" "}
            <span style={{ color: "var(--muted)" }}>— 30 days for most items. Free return shipping on many products.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Keep receipts</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Digital receipts via email are becoming common. Store apps track purchases automatically.</span>
          </li>
        </ul>
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Sales Tax</h2>
      <div className="rounded-[18px] border p-5" style={{ borderColor: "var(--line)" }}>
        <div className="space-y-3">
          <p className="text-[14px]" style={{ color: "var(--muted)" }}>
            Unlike India's MRP system, US price tags do NOT include sales tax. The tax is added at checkout.
            Sales tax varies by state from 0% to over 10%. This surprises many Indians on their first purchase.
          </p>
          <div>
            <h3 className="text-[14px] font-[650] mb-1">States with no sales tax</h3>
            <div className="flex flex-wrap gap-2">
              {NO_SALES_TAX_STATES.map((s) => (
                <span key={s} className="rounded-full px-2.5 py-0.5 text-[12px] font-[700]"
                  style={{ background: "var(--tint)", color: "var(--primary)" }}>{s}</span>
              ))}
            </div>
          </div>
          <p className="text-[14px]" style={{ color: "var(--muted)" }}>
            Most states exempt groceries from sales tax. Clothing is taxed in most states but exempt in a few (Pennsylvania, New Jersey for clothing under $175).
          </p>
        </div>
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Price Matching and Coupons</h2>
      <div className="rounded-[18px] border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <ul className="space-y-3">
          <li className="text-[14px]">
            <span className="font-[650]">Honey browser extension</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Automatically finds and applies coupon codes at checkout when shopping online. Free to use.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">RetailMeNot</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Website with coupon codes and cashback offers for thousands of stores.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Rakuten (formerly Ebates)</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Cashback on online purchases (1-10% back). Pays you quarterly via check or PayPal.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Price matching</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Target, Best Buy, and Walmart match competitors' prices. Show the lower price on your phone at checkout.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Credit card rewards</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Use cashback or points credit cards for all purchases. Chase Freedom, Citi Double Cash, and Amex Blue Cash are popular.</span>
          </li>
        </ul>
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Indian-Specific Shopping</h2>
      <div className="rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <ul className="space-y-3">
          <li className="text-[14px]">
            <span className="font-[650]">Indian clothes online</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Utsav Fashion, Cbazaar, and Mirraw ship to the US. Amazon also has Indian ethnic wear sellers.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Local Indian boutiques</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Found near Indian grocery stores in cities with large Indian populations (Edison NJ, Fremont CA, Irving TX, Decatur GA). Best for wedding and festival outfits.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Gold jewelry</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Indian gold jewelry stores exist in most major metro areas (Malabar Gold, Kalyan Jewellers, local jewelers). 22K gold is available. Prices are based on daily gold rate plus making charges.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Indian groceries</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Patel Brothers, India Bazaar, Apna Bazaar, and local Indian stores. Many cities have multiple options. Some items available at Walmart and Costco too.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Spices in bulk</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Indian stores have the best prices. For small quantities, Amazon has good options. Costco carries turmeric, cumin, and chili powder in bulk.</span>
          </li>
        </ul>
      </div>

      <div className="mt-6 rounded-[14px] border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h3 className="text-[14px] font-[650] mb-1">Pro tip</h3>
        <p className="text-[13px]" style={{ color: "var(--muted)" }}>
          Download store apps (Walmart, Target, Costco) for digital coupons, price scanning, and easy returns.
          Many stores offer additional app-only discounts. Use Google Maps to find stores near you.
        </p>
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Prices, policies, and availability may vary by location. Sales tax rates and exemptions change — check your state's current rules.
        Membership costs shown are as of 2026.
      </p>
    </div>
  );
}
