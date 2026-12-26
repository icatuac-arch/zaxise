import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Emergency Resources | Life in America",
  description: "Emergency contacts, Indian consulate directory, and crisis resources for the Indian-American community.",
  alternates: { canonical: "/life/emergency" },
};

const EMERGENCY = [
  { number: "911", label: "Police, Fire, Medical Emergency", context: "Call from any phone. Available 24/7." },
  { number: "211", label: "Social Services & Community Resources", context: "Food, housing, healthcare referrals." },
  { number: "988", label: "Suicide & Crisis Lifeline", context: "Call or text 988. Available 24/7 in multiple languages." },
  { number: "1-800-222-1222", label: "Poison Control", context: "Available 24/7. Keep this number on your refrigerator." },
  { number: "1-800-799-7233", label: "National Domestic Violence Hotline", context: "Call, text, or chat. Confidential, 24/7." },
];

const CONSULATES = [
  { city: "Washington DC (Embassy)", phone: "202-939-7000", url: "https://www.indianembassyusa.gov.in/", jurisdiction: "Bermuda, DC, Kentucky, Maryland, North Carolina, Virginia, West Virginia" },
  { city: "Atlanta", phone: "404-962-5505", url: "https://www.cgiatlanta.gov.in/", jurisdiction: "Alabama, Florida, Georgia, Mississippi, Puerto Rico, South Carolina, Tennessee, US Virgin Islands" },
  { city: "Boston", phone: "617-217-2600", url: "https://www.cgiboston.gov.in/", jurisdiction: "Maine, Massachusetts, New Hampshire, Rhode Island, Vermont", caveat: "Most services handled via CGI New York except attestation and NOC" },
  { city: "Chicago", phone: "312-595-0405", url: "https://www.cgichicago.gov.in/", jurisdiction: "Illinois, Indiana, Iowa, Michigan, Minnesota, Missouri, Wisconsin" },
  { city: "Houston", phone: "713-626-2148", url: "https://www.cgihouston.gov.in/", jurisdiction: "Arkansas, Kansas, Louisiana, Oklahoma, Texas" },
  { city: "Los Angeles", phone: "323-938-5425", url: "https://www.cgilosangeles.gov.in/", jurisdiction: "Southern California (Imperial, Kern, Los Angeles, Orange, Riverside, San Bernardino, San Diego, San Luis Obispo, Santa Barbara, Ventura counties), Arizona, Nevada, New Mexico" },
  { city: "New York", phone: "212-774-0600", url: "https://www.indiainnewyork.gov.in/", jurisdiction: "Connecticut, Delaware, New Jersey, New York, Ohio, Pennsylvania (+ Boston-jurisdiction states for most services)" },
  { city: "San Francisco", phone: "415-668-0662", url: "https://www.cgisf.gov.in/", jurisdiction: "Northern California (remaining counties), Colorado, Guam, Hawaii, Utah, Wyoming" },
  { city: "Seattle", phone: "206-420-7752", url: "https://www.cgiseattle.gov.in/", jurisdiction: "Alaska, Idaho, Montana, Nebraska, North Dakota, Oregon, South Dakota, Washington" },
];

export default function EmergencyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Emergency resources
      </h1>
      <p className="mt-2 text-[16px]" style={{ color: "var(--muted)" }}>
        Save these numbers. Share with family members, especially visiting parents.
      </p>

      {/* Emergency numbers */}
      <div className="mt-8 space-y-3">
        {EMERGENCY.map((e) => (
          <div key={e.number} className="flex items-center gap-4 rounded-[16px] border p-5"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <a href={`tel:${e.number.replace(/-/g, "")}`}
              className="shrink-0 rounded-full px-4 py-2 text-[18px] font-[800] text-white"
              style={{ background: "#dc2626" }}>
              {e.number}
            </a>
            <div>
              <p className="text-[15px] font-[650]">{e.label}</p>
              <p className="text-[13px]" style={{ color: "var(--muted)" }}>{e.context}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Indian Consulates */}
      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>
        Indian consulates in the US
      </h2>
      <div className="space-y-3">
        {CONSULATES.map((c) => (
          <div key={c.city} className="rounded-[14px] border p-4"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[15px] font-[650]">{c.city}</h3>
                <p className="text-[12px] mt-0.5" style={{ color: "var(--muted)" }}>{c.jurisdiction}</p>
                {"caveat" in c && c.caveat && (
                  <p className="text-[11px] mt-1 italic" style={{ color: "var(--muted)" }}>{c.caveat}</p>
                )}
              </div>
              <a href={`tel:${c.phone.replace(/-/g, "")}`}
                className="shrink-0 text-[14px] font-[600]" style={{ color: "var(--primary)" }}>
                {c.phone}
              </a>
            </div>
            <a href={c.url} target="_blank" rel="noopener noreferrer"
              className="mt-2 inline-block text-[12px] font-[600]" style={{ color: "var(--primary)" }}>
              Official website ↗
            </a>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[11px]" style={{ color: "var(--muted)" }}>
        Jurisdictions reviewed Dec 26, 2026.{" "}
        <a href="https://indianembassyusa.gov.in/consular-services/getting-started" target="_blank" rel="noopener noreferrer"
          className="font-[600]" style={{ color: "var(--primary)" }}>
          Source: Indian Embassy USA ↗
        </a>
      </p>

      <div className="mt-8 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <h3 className="text-[15px] font-[650] mb-2">Tips for visiting parents</h3>
        <ul className="space-y-1 text-[14px]" style={{ color: "var(--muted)" }}>
          <li>Write emergency numbers on a card in their language</li>
          <li>Save your address and nearest hospital in their phone</li>
          <li>Teach them to dial 911 and say the address</li>
          <li>Keep insurance policy number easily accessible</li>
        </ul>
      </div>

      <div className="mt-8 rounded-[16px] p-5" style={{ background: "var(--tint)" }}>
        <p className="text-[12px]" style={{ color: "var(--muted)" }}>
          <span className="font-[650]">Disclaimer:</span> This guide is for informational purposes only. Phone numbers and
          jurisdictions may change. Verify all information with official sources. Jurisdictions reviewed Dec 26, 2026
          per Indian Embassy USA. Always call the consulate to confirm services for your specific location.
        </p>
      </div>
    </div>
  );
}
