import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Indian Grocery Stores Near You",
  description:
    "Find Indian grocery stores, supermarkets, and specialty food shops in your metro area. Verified listings across 24 cities.",
};

export default function GroceriesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
