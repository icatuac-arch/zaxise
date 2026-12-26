"use client";

import NearMeListings from "@/components/near-me/NearMeListings";

export default function AssociationsPage() {
  return (
    <NearMeListings
      category="community"
      heading="Indian associations & organizations"
      subtitle="Community organizations, cultural associations, and regional groups"
      searchPlaceholder="Search associations, organizations..."
    />
  );
}
