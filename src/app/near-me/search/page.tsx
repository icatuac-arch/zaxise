"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, Suspense } from "react";

function SearchRedirector() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const q = searchParams.get("q");
    const metro = searchParams.get("metro");
    const category = searchParams.get("category");
    const qs = new URLSearchParams();
    if (q) qs.set("q", q);
    if (metro) qs.set("metro", metro);
    if (category) qs.set("category", category);
    const query = qs.toString();
    router.replace(`/near-me${query ? `?${query}` : ""}`);
  }, [searchParams, router]);

  return <p style={{ color: "var(--muted)" }}>Redirecting...</p>;
}

export default function NearMeSearchRedirect() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--paper)" }}>
      <Suspense fallback={<p style={{ color: "var(--muted)" }}>Redirecting...</p>}>
        <SearchRedirector />
      </Suspense>
    </div>
  );
}
