import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trip Planner | Jayoti Travel",
  description: "Plan your trip with a personalized itinerary. 1-14 day trips with pace, interest and dietary preferences.",
};

export default function PlannerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
