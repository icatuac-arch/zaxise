import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Business Portal — Jayoti",
  description: "Claim and manage your business listing on Jayoti. Edit your profile, add offers, and respond to leads.",
  alternates: { canonical: "/portal" },
};

export default function PortalPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--ink)" }}>Business Portal</h1>
      <p className="text-sm mb-8" style={{ color: "var(--muted)" }}>
        Manage your verified business listing on Jayoti. Every business verified — no random posts.
      </p>

      <div className="space-y-4">
        <Link
          href="/portal/claim"
          className="block rounded-2xl border p-6 transition-shadow hover:shadow-md"
          style={{ borderColor: "var(--line)", background: "var(--surface)" }}
        >
          <h2 className="text-lg font-bold mb-1" style={{ color: "var(--ink)" }}>Claim Your Business</h2>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Find your business in our directory and verify ownership via email, phone, or domain match.
          </p>
        </Link>

        <Link
          href="/portal/dashboard"
          className="block rounded-2xl border p-6 transition-shadow hover:shadow-md"
          style={{ borderColor: "var(--line)", background: "var(--surface)" }}
        >
          <h2 className="text-lg font-bold mb-1" style={{ color: "var(--ink)" }}>Dashboard</h2>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Already claimed? Edit your profile, manage offers, and view leads.
          </p>
        </Link>
      </div>

      <div className="mt-10 pt-6" style={{ borderTop: "1px solid var(--line)" }}>
        <h3 className="text-sm font-bold mb-3" style={{ color: "var(--ink)" }}>How it works</h3>
        <div className="space-y-3 text-sm" style={{ color: "var(--muted)" }}>
          <div className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "var(--tint)", color: "var(--primary)" }}>1</span>
            <p><strong style={{ color: "var(--ink)" }}>Find your listing</strong> — Search by business name in our verified directory.</p>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "var(--tint)", color: "var(--primary)" }}>2</span>
            <p><strong style={{ color: "var(--ink)" }}>Verify ownership</strong> — Auto-verified if your email/phone matches the listing, or via domain match.</p>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "var(--tint)", color: "var(--primary)" }}>3</span>
            <p><strong style={{ color: "var(--ink)" }}>Manage your presence</strong> — Edit description, hours, photos, languages, add time-limited offers, respond to leads.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
