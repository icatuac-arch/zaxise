import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Indian Associations & Community Organizations | Near Me | Jayoti",
  description: "Find Indian community organizations, cultural associations, and regional groups across America.",
};

const NATIONAL = [
  { name: "FIA (Federation of Indian Associations)", desc: "Umbrella organization for Indian associations across the Northeast US. Organizes India Day Parade in NYC.", url: "https://www.fianynjct.org/" },
  { name: "GOPIO (Global Organization of People of Indian Origin)", desc: "International network connecting the Indian diaspora. Chapters in many US cities.", url: "https://www.gopio.net/" },
  { name: "AAPI (American Association of Physicians of Indian Origin)", desc: "Network of Indian-origin physicians. Mentorship, advocacy, and community health.", url: "https://www.aapiusa.org/" },
  { name: "TiE (The Indus Entrepreneurs)", desc: "Global network of entrepreneurs. Local chapters host events, mentorship, and startup support.", url: "https://tie.org/" },
  { name: "USINPAC (US-India Political Action Committee)", desc: "Advocacy for Indian-American interests in US politics.", url: "https://www.usinpac.com/" },
];

const REGIONAL = [
  { name: "Telugu associations (TANA, ATA)", desc: "Telugu Association of North America and American Telugu Association — conventions, cultural events" },
  { name: "Gujarati associations (GANA)", desc: "Gujarati cultural programs, Navratri Garba, Diwali events" },
  { name: "Tamil associations (FeTNA)", desc: "Federation of Tamil Sangams — Tamil cultural events, language schools" },
  { name: "Marathi Mandals", desc: "Marathi community groups — Ganesh Chaturthi, Diwali programs" },
  { name: "Kannada Koota", desc: "Kannada cultural organizations in many US cities" },
  { name: "Bengali associations", desc: "Durga Puja committees, cultural programs, Rabindra Jayanti" },
  { name: "Punjabi / Sikh organizations", desc: "Gurdwara-based community organizations, Vaisakhi celebrations" },
  { name: "Kerala associations (FOMAA)", desc: "Federation of Malayalee Associations of Americas — Onam, cultural events" },
];

export default function AssociationsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/near-me" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Near Me
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Indian associations & organizations
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Connect with the Indian community through cultural organizations, professional groups, and regional associations.
      </p>

      <h2 className="mt-8 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>National organizations</h2>
      <div className="space-y-3">
        {NATIONAL.map((o) => (
          <div key={o.name} className="rounded-[14px] border p-5"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[16px] font-[650]">{o.name}</h3>
              {o.url && (
                <a href={o.url} target="_blank" rel="noopener noreferrer"
                  className="shrink-0 text-[12px] font-[600]" style={{ color: "var(--primary)" }}>Website ↗</a>
              )}
            </div>
            <p className="mt-1 text-[14px]" style={{ color: "var(--muted)" }}>{o.desc}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Regional / language groups</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {REGIONAL.map((r) => (
          <div key={r.name} className="rounded-[14px] border p-4"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <h3 className="text-[14px] font-[650]">{r.name}</h3>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{r.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <h3 className="text-[15px] font-[650] mb-2">How to find your local chapter</h3>
        <ul className="space-y-1.5 text-[14px]" style={{ color: "var(--muted)" }}>
          <li>Search Facebook for &ldquo;[your language] association [your city]&rdquo;</li>
          <li>Ask at your local temple or gurdwara</li>
          <li>Check university Indian student associations (ISA/SASA)</li>
          <li>WhatsApp groups — ask Indian colleagues or neighbors</li>
          <li>Meetup.com — search for Indian interest groups</li>
        </ul>
      </div>

      <p className="mt-6 text-[12px]" style={{ color: "var(--muted)" }}>
        Organizations and their activities change. Jayoti does not endorse specific organizations.
      </p>
    </div>
  );
}
