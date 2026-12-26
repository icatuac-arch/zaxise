import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Immigration Timelines — H-1B, Green Card, OCI & More",
  description:
    "Step-by-step immigration timelines for H-1B, Green Card, H-4 EAD, and OCI with processing times and official source links.",
  alternates: { canonical: "/life/immigration" },
};

export default function ImmigrationLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
