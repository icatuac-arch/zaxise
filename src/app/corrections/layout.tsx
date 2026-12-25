import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Report a Correction",
  description: "Found something inaccurate on Jayoti? Help us fix it. We review every report.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
