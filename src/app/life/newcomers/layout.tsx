import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "New to America — 90-Day Checklist | Life in America",
  description: "A practical checklist for your first 90 days in America — SSN, banking, housing, DMV, and more.",
  alternates: { canonical: "/life/newcomers" },
};

export default function NewcomersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
