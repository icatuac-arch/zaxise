import { Metadata } from "next";
import ClaimClient from "./ClaimClient";

export const metadata: Metadata = {
  title: "Claim Your Business — Jayoti Portal",
  description: "Verify ownership of your business listing on Jayoti.",
  alternates: { canonical: "/portal/claim" },
};

export default function ClaimPage() {
  return <ClaimClient />;
}
