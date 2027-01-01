import { Metadata } from "next";
import { Suspense } from "react";
import HomePageToggle from "@/components/home/HomePageToggle";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomePageToggle />
    </Suspense>
  );
}
