import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "OCI & Passport Resources | Life in America",
  description: "Step-by-step checklists for OCI, Indian passport, US passport, and visa applications with official source links.",
  alternates: { canonical: "/life/documents" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
