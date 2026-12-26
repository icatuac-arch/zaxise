"use client";

import NearMeListings from "@/components/near-me/NearMeListings";

export default function TemplesPage() {
  return (
    <NearMeListings
      category="culture-faith"
      heading="Temples & spiritual centers"
      subtitle="Hindu temples, Jain derasars, Sikh gurdwaras, and spiritual centers"
      searchPlaceholder="Search temples, gurdwaras, pandits..."
    />
  );
}
