import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Today's Facts",
  description: "5 fascinating facts picked fresh for today from our library of 40,000+ verified facts.",
  alternates: { canonical: "/facts/today" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
