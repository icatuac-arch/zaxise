"use client";

import NearMeListings from "@/components/near-me/NearMeListings";

export default function GroceriesPage() {
  return (
    <NearMeListings
      category="food-grocery"
      heading="Indian grocery stores"
      subtitle="Indian grocery stores, supermarkets, and specialty food shops"
      searchPlaceholder="Search grocery stores..."
      subcategoryHint="grocery"
    />
  );
}
