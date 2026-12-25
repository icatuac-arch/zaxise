import { NextResponse } from "next/server";

/**
 * GET /api/v1/routes
 * Returns the route inventory for QA and parity tracking.
 * This is the master list of all Jayoti routes.
 */
export async function GET() {
  const routes = [
    // Homepage
    { route: "/", section: "Home", status: "live", description: "Editorial portal homepage" },

    // Life in America
    { route: "/life", section: "Life in America", status: "live", description: "Guide hub" },
    { route: "/life/documents", section: "Life in America", status: "live", description: "OCI, passport, visa resources" },
    { route: "/life/newcomers", section: "Life in America", status: "live", description: "First 90 days interactive checklist" },
    { route: "/life/money", section: "Life in America", status: "live", description: "Remittance, NRE/NRO, tax" },
    { route: "/life/family", section: "Life in America", status: "live", description: "Schools, healthcare, elder" },
    { route: "/life/parents", section: "Life in America", status: "live", description: "Parents visiting from India checklist" },
    { route: "/life/nre-nro", section: "Life in America", status: "live", description: "NRE vs NRO accounts guide" },
    { route: "/life/immigration", section: "Life in America", status: "live", description: "Immigration timelines (H-1B, GC, OCI)" },
    { route: "/life/taxes", section: "Life in America", status: "live", description: "Tax resources for NRIs" },
    { route: "/life/driving", section: "Life in America", status: "live", description: "Driving license guide" },
    { route: "/life/banking", section: "Life in America", status: "live", description: "Banking & credit guide" },
    { route: "/life/credit-cards", section: "Life in America", status: "live", description: "Credit cards for newcomers" },
    { route: "/life/schools", section: "Life in America", status: "live", description: "School enrollment guide" },
    { route: "/life/healthcare", section: "Life in America", status: "live", description: "Healthcare navigation" },
    { route: "/life/festivals", section: "Life in America", status: "live", description: "Indian festival calendar" },
    { route: "/life/housing", section: "Life in America", status: "live", description: "Finding housing guide" },
    { route: "/life/insurance", section: "Life in America", status: "live", description: "Insurance guide" },
    { route: "/life/utilities", section: "Life in America", status: "live", description: "Setting up utilities" },
    { route: "/life/tipping", section: "Life in America", status: "live", description: "Tipping guide" },
    { route: "/life/cultural-differences", section: "Life in America", status: "live", description: "Cultural differences India vs America" },
    { route: "/life/remittance", section: "Life in America", status: "live", description: "Remittance calculator" },

    // Near Me
    { route: "/near-me", section: "Local", status: "live", description: "Local services hub" },
    { route: "/classifieds", section: "Local", status: "live", description: "Indian classifieds" },
    { route: "/near-me/groceries", section: "Local", status: "live", description: "Indian grocery stores" },
    { route: "/near-me/veg-food", section: "Local", status: "live", description: "Vegetarian & Jain food guide" },
    { route: "/near-me/temples", section: "Local", status: "live", description: "Temples & spiritual centers" },
    { route: "/near-me/classes", section: "Local", status: "live", description: "Music, dance & language classes" },
    { route: "/near-me/professionals", section: "Local", status: "live", description: "Professional services" },
    { route: "/near-me/associations", section: "Local", status: "live", description: "Community associations" },

    // Travel (40+ routes)
    { route: "/travel", section: "Travel", status: "live", description: "Travel hub" },
    { route: "/travel/planner", section: "Travel", status: "live", description: "Trip planner MVP" },
    { route: "/travel/destinations", section: "Travel", status: "live", description: "Destination directory" },
    { route: "/travel/usa-to-india", section: "Travel", status: "live", description: "USA to India guide" },
    { route: "/travel/country/[slug]", section: "Travel", status: "live", description: "63 country pages" },
    { route: "/travel/india-checklist", section: "Travel", status: "live", description: "India trip checklist with doc branching" },

    // Tools
    { route: "/tools", section: "Tools", status: "live", description: "47 utility tools" },
    { route: "/tools-savings", section: "Tools", status: "live", description: "Tools & savings hub" },
    { route: "/calc", section: "Calculators", status: "live", description: "36 calculators" },

    // Content
    { route: "/facts", section: "Facts", status: "live", description: "40K+ facts library" },
    { route: "/time", section: "Time & Space", status: "live", description: "Clocks, astronomy, ISS" },
    { route: "/social", section: "Social", status: "live", description: "SocialMarketly" },

    // Commerce
    { route: "/deals", section: "Deals", status: "live", description: "Tech deals board" },
    { route: "/internships", section: "Careers", status: "live", description: "Internship listings" },
    { route: "/rent-or-buy", section: "Housing", status: "live", description: "Rent vs buy calculator" },

    // Admin
    { route: "/admin/appearance", section: "Admin", status: "live", description: "Theme management" },

    // Utility
    { route: "/search", section: "Utility", status: "live", description: "Site search with autocomplete" },
    { route: "/explore", section: "Utility", status: "live", description: "Feature directory" },
    { route: "/corrections", section: "Utility", status: "live", description: "Report corrections" },

    // Legal
    { route: "/about", section: "Legal", status: "live", description: "About Jayoti" },
    { route: "/contact", section: "Legal", status: "live", description: "Contact" },
    { route: "/privacy", section: "Legal", status: "live", description: "Privacy policy" },
    { route: "/terms", section: "Legal", status: "live", description: "Terms of service" },
    { route: "/disclaimer", section: "Legal", status: "live", description: "Disclaimer" },

    // APIs
    { route: "/api/v1/home", section: "API", status: "live", description: "Homepage feed" },
    { route: "/api/v1/search", section: "API", status: "live", description: "Search" },
    { route: "/api/v1/events", section: "API", status: "live", description: "Events" },
    { route: "/api/v1/places", section: "API", status: "live", description: "Directory" },
    { route: "/api/v1/guides", section: "API", status: "live", description: "Guides" },
    { route: "/api/v1/rates", section: "API", status: "live", description: "Exchange rates" },
    { route: "/api/v1/corrections", section: "API", status: "live", description: "Submit corrections" },
    { route: "/api/v1/appearance", section: "API", status: "live", description: "Active theme" },
    { route: "/api/v1/admin/appearance", section: "API", status: "live", description: "Theme admin" },
    { route: "/api/v1/admin/flags", section: "API", status: "live", description: "Feature flags admin" },
    { route: "/api/v1/plan", section: "API", status: "live", description: "Travel planner" },
    { route: "/api/v1/status", section: "API", status: "live", description: "Operational status" },

    // Admin
    { route: "/admin/dashboard", section: "Admin", status: "live", description: "Operational dashboard" },
    { route: "/admin/flags", section: "Admin", status: "live", description: "Feature flags UI" },
  ];

  return NextResponse.json({
    data: routes,
    meta: {
      total: routes.length,
      live: routes.filter((r) => r.status === "live").length,
      asOf: new Date().toISOString(),
    },
  });
}
