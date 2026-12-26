"use client";

import NearMeListings from "@/components/near-me/NearMeListings";

export default function ProfessionalsPage() {
  return (
    <NearMeListings
      category="professional"
      heading="Professional services"
      subtitle="Immigration attorneys, CPAs, insurance agents, realtors, doctors, and more"
      searchPlaceholder="Search attorneys, CPAs, realtors..."
    />
  );
}
