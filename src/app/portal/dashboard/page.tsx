import { Metadata } from "next";
import { Suspense } from "react";
import DashboardClient from "./DashboardClient";

export const metadata: Metadata = {
  title: "Business Dashboard — Jayoti Portal",
  description: "Manage your business profile, offers, and leads on Jayoti.",
  alternates: { canonical: "/portal/dashboard" },
};

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-12"><p style={{ color: "var(--muted)" }}>Loading dashboard...</p></div>}>
      <DashboardClient />
    </Suspense>
  );
}
