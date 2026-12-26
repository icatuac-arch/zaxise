"use client";

import NearMeListings from "@/components/near-me/NearMeListings";

export default function ClassesPage() {
  return (
    <NearMeListings
      category="learning"
      heading="Music, dance & classes"
      subtitle="Indian classical music, dance, language, tutoring, and enrichment programs"
      searchPlaceholder="Search music, dance, language classes..."
    />
  );
}
