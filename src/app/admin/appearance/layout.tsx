import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Appearance — Admin",
  robots: { index: false, follow: false },
};

export default function AppearanceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
