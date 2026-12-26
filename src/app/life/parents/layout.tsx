import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Parents Visiting from India | Life in America",
  description: "A practical checklist for hosting your parents visiting from India — before arrival, during stay, and accessibility.",
  alternates: { canonical: "/life/parents" },
};

export default function ParentsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
