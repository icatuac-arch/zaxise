import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "India Trip Checklist | Jayoti Travel",
  description: "Personalized travel checklist for India trips — select your document type (Indian passport, US passport, OCI, or other) for step-by-step guidance.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
