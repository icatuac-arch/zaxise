import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Housing Insights | Life in America",
  description:
    "Data-driven housing insights — market trends, tips, and stats for Indians navigating the US housing market.",
  alternates: { canonical: "/life/housing-insights" },
};

export default function HousingInsightsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
