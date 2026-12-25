import { NextResponse } from "next/server";

/**
 * GET /api/v1/guides
 * Returns available guide categories and their routes.
 * Static for now — will be dynamic when editorial CMS is built.
 */

const GUIDES = [
  {
    id: "documents",
    title: "Immigration & Documents",
    description: "OCI, passport, visa, green card — official processes and checklists.",
    route: "/life/documents",
    topics: ["OCI", "Indian passport", "US passport", "Visa & immigration", "Notary & apostille"],
  },
  {
    id: "newcomers",
    title: "New to America",
    description: "First 90 days checklist for new arrivals.",
    route: "/life/newcomers",
    topics: ["SSN & ITIN", "Banking", "Housing", "Healthcare", "Transportation"],
  },
  {
    id: "money",
    title: "Money Across Borders",
    description: "Remittance, NRE/NRO, cross-border tax resources.",
    route: "/life/money",
    topics: ["Remittance", "NRE & NRO", "Tax resources", "Rent vs. Buy"],
  },
  {
    id: "family",
    title: "Family & Healthcare",
    description: "Schools, childcare, visiting parents, elder resources.",
    route: "/life/family",
    topics: ["Schools", "Parents visiting", "Healthcare", "Senior resources"],
  },
];

export async function GET() {
  return NextResponse.json({
    data: GUIDES,
    meta: {
      requestId: crypto.randomUUID(),
      asOf: new Date().toISOString(),
      count: GUIDES.length,
    },
    error: null,
  });
}
