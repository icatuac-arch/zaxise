import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "OCI & Passport Resources | Life in America | Jayoti",
  description: "Choose your document and jurisdiction to find official instructions for OCI, passport, visa and more.",
};

const DOCUMENTS = [
  {
    title: "OCI (Overseas Citizen of India)",
    desc: "Application, renewal, and miscellaneous services for OCI cardholders.",
    official: "https://ociservices.gov.in/",
    items: ["New OCI card", "Re-issue / renewal", "Miscellaneous services", "Consular jurisdiction"],
  },
  {
    title: "Indian Passport",
    desc: "New passport, renewal, and name/address changes through the Indian consulate.",
    official: "https://www.passportindia.gov.in/",
    items: ["New passport", "Renewal", "Name change", "Emergency / Tatkal"],
  },
  {
    title: "US Passport",
    desc: "Application, renewal, and name changes through the US State Department.",
    official: "https://travel.state.gov/content/travel/en/passports.html",
    items: ["New passport", "Renewal by mail", "Name change", "Expedited processing"],
  },
  {
    title: "Visa & Immigration",
    desc: "H-1B, H-4 EAD, Green Card, and other immigration processes.",
    official: "https://www.uscis.gov/",
    items: ["H-1B status", "H-4 EAD", "Green Card (I-485)", "Travel document (AP)"],
  },
  {
    title: "Notary & Apostille",
    desc: "Document authentication for use in India.",
    official: "https://travel.state.gov/content/travel/en/records-and-authentications/authenticate-your-document/apostille-requirements.html",
    items: ["Apostille process", "Notarization", "Indian consulate attestation"],
  },
];

export default function DocumentsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        OCI & passport resources
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Choose your document and jurisdiction to find official instructions.
      </p>

      <div className="mt-8 space-y-5">
        {DOCUMENTS.map((d) => (
          <section
            key={d.title}
            className="rounded-[18px] border p-6"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <h2 className="text-[20px] font-[650]" style={{ letterSpacing: "-0.6px" }}>{d.title}</h2>
            <p className="mt-1 text-[14px]" style={{ color: "var(--muted)" }}>{d.desc}</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {d.items.map((item) => (
                <li key={item} className="flex items-center gap-2 text-[14px]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--primary)" }} />
                  {item}
                </li>
              ))}
            </ul>
            <a
              href={d.official}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block text-[13px] font-[600]"
              style={{ color: "var(--primary)" }}
            >
              Official source ↗
            </a>
          </section>
        ))}
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Jayoti provides official source links for reference. We do not offer legal advice or determine eligibility.
        Always verify requirements with the official agency before applying.
      </p>
    </div>
  );
}
