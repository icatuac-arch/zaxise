import { Suspense } from "react";
import { connection } from "next/server";
import NearMeClient from "./NearMeClient";

export const metadata = {
  title: "Near Me — Indian Businesses & Services",
  description: "Find Indian businesses, professionals, temples, groceries, and services near you.",
  alternates: { canonical: "/near-me" },
};

async function NearMeWithParams({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await connection();
  const params = await searchParams;
  return <NearMeClient initialQuery={params.q || ""} initialMetro={params.metro || ""} initialCategory={params.category || ""} />;
}

export default function NearMePage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1512px] px-5 py-16 text-center" style={{ color: "var(--muted)" }}>Loading...</div>}>
      <NearMeWithParams searchParams={searchParams} />
    </Suspense>
  );
}
