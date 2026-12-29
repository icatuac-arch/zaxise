import { Metadata } from "next";
import HomePageToggle from "@/components/home/HomePageToggle";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return <HomePageToggle />;
}
