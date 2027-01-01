import { Metadata } from "next";
import PinboardClient from "./PinboardClient";

export const metadata: Metadata = {
  title: "Pinboard — Save & Compare Businesses — Jayoti",
  description: "Save your favorite businesses and compare up to 3 side by side.",
  alternates: { canonical: "/pinboard" },
};

export default function PinboardPage() {
  return <PinboardClient />;
}
