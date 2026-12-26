import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Near Me — Indian Businesses & Community",
  description:
    "Discover Indian grocery stores, temples, restaurants, classes, and professional services in your metro area.",
  alternates: { canonical: "/near-me" },
};

export default function NearMeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
