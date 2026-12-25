import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tools & Savings | Jayoti",
  description: "Everyday calculators, practical utilities and carefully sourced deals. 47 tools + 36 calculators.",
};

export default function ToolsSavingsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
