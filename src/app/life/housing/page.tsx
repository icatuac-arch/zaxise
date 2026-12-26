import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Housing Guide for New Arrivals | Life in America",
  description: "Finding housing in America — apartment search, lease terms, renter rights, and tips for first-time renters from India.",
  alternates: { canonical: "/life/housing" },
};

const PLATFORMS = [
  { name: "Zillow", desc: "Largest real estate marketplace — apartments, houses, prices", url: "https://www.zillow.com/" },
  { name: "Apartments.com", desc: "Dedicated apartment search with virtual tours", url: "https://www.apartments.com/" },
  { name: "Craigslist", desc: "Classifieds including room shares and sublets — be careful of scams", url: "https://www.craigslist.org/" },
  { name: "Facebook Marketplace", desc: "Room shares and sublets, especially in Indian community groups" },
  { name: "Realtor.com", desc: "Official MLS listings for buying or renting", url: "https://www.realtor.com/" },
];

const LEASE_TERMS = [
  { term: "Security deposit", meaning: "Usually 1-2 months rent, refundable when you move out if no damage" },
  { term: "Lease term", meaning: "Typically 12 months. Breaking early has penalties (usually 2 months rent)" },
  { term: "Utilities", meaning: "Some included, some not. Ask about electricity, gas, water, internet, trash" },
  { term: "Renters insurance", meaning: "Often required. $15-30/month. Covers your belongings, not the building" },
  { term: "Credit check", meaning: "Landlord will check your credit. No US credit? Offer extra deposit or guarantor" },
  { term: "Co-signer / guarantor", meaning: "Someone with US credit who agrees to pay if you default" },
  { term: "Move-in costs", meaning: "First month + last month + security deposit. Budget 3x monthly rent upfront" },
];

const TIPS = [
  "Visit the apartment in person before signing anything",
  "Take photos/video of the unit before moving in",
  "Read the entire lease — especially about breaking early, pets, guests",
  "Check commute time to your workplace during rush hour",
  "Ask about parking costs (can be $100-300/month in cities)",
  "Indian community Facebook groups often have room shares and sublet posts",
  "Furnished apartments cost more but save hassle for short stays",
  "Many buildings require proof of income (pay stubs or offer letter)",
];

export default function HousingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Finding housing
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Apartment search, lease terms, and tips for first-time renters from India.
      </p>

      <div className="mt-6 rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <h3 className="text-[15px] font-[650] mb-1">Budget guideline</h3>
        <p className="text-[14px]" style={{ color: "var(--muted)" }}>
          Aim to spend no more than 30% of your gross monthly income on rent.
          If you earn $6,000/month, target apartments at $1,800 or less.
        </p>
        <Link href="/rent-or-buy" className="mt-2 inline-block text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
          Rent vs. Buy calculator →
        </Link>
      </div>

      <h2 className="mt-8 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Where to search</h2>
      <div className="space-y-3">
        {PLATFORMS.map((p) => (
          <div key={p.name} className="flex items-start justify-between gap-3 rounded-[14px] border p-4"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div>
              <h3 className="text-[15px] font-[650]">{p.name}</h3>
              <p className="text-[13px] mt-0.5" style={{ color: "var(--muted)" }}>{p.desc}</p>
            </div>
            {p.url && (
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-[12px] font-[600]" style={{ color: "var(--primary)" }}>↗</a>
            )}
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Lease terms to know</h2>
      <div className="rounded-[18px] border overflow-hidden" style={{ borderColor: "var(--line)" }}>
        {LEASE_TERMS.map((t, i) => (
          <div key={t.term} className="px-5 py-3" style={{ borderTop: i > 0 ? "1px solid var(--line)" : undefined }}>
            <span className="text-[14px] font-[650]">{t.term}</span>
            <p className="text-[13px] mt-0.5" style={{ color: "var(--muted)" }}>{t.meaning}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Tips for Indian renters</h2>
      <div className="space-y-2">
        {TIPS.map((t) => (
          <div key={t} className="flex items-start gap-2 text-[14px]">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--primary)" }} />
            {t}
          </div>
        ))}
      </div>

      {/* Related services */}
      <div className="mt-10 rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <h2 className="text-[16px] font-[650] mb-3" style={{ color: "var(--ink)" }}>Find services near you</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/near-me?cat=real-estate" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Realtors & apartments →
          </Link>
          <Link href="/near-me?cat=home-daily" className="rounded-full border px-4 py-2 text-[13px] font-[600] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
            Movers & home services →
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          <span className="font-[650]">Disclaimer:</span> This guide is for informational purposes only and does not constitute
          legal advice. Housing laws vary by state and city. Verify all information with official sources before making decisions.
          Jayoti does not endorse specific listings or landlords.
        </p>
      </div>
    </div>
  );
}
