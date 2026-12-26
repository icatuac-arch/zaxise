"use client";

import NearMeListings from "@/components/near-me/NearMeListings";

export default function VegFoodPage() {
  return (
    <NearMeListings
      category="food-grocery"
      heading="Indian restaurants & food"
      subtitle="Vegetarian, Jain, and Indian restaurants and caterers"
      searchPlaceholder="Search restaurants, caterers..."
      subcategoryHint="restaurant"
    />
  );
}
