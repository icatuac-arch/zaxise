import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trip Planner",
  description: "Plan your trip with a personalized itinerary. 1-14 day trips with pace, interest and dietary preferences.",
  alternates: { canonical: '/travel/planner' },
};

export default function PlannerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
