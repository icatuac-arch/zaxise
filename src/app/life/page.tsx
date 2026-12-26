import type { Metadata } from "next";
import LifeHub from "./LifeHub";

export const metadata: Metadata = {
  title: "Life in America — Practical Guides",
  description: "Practical guides for settling in, managing documents and supporting family in America.",
  alternates: { canonical: "/life" },
};

export default function LifePage() {
  return <LifeHub />;
}
