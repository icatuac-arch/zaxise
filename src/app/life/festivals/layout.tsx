import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Indian Festival Calendar | Life in America | Jayoti",
  description: "Major Indian festivals in 2027 — dates, regional significance, and how they are celebrated in America.",
};

export default function FestivalsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
