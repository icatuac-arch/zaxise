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

    // Near Me
    { route: "/near-me", section: "Local", status: "live", description: "Local services hub" },
    { route: "/classifieds", section: "Local", status: "live", description: "Indian classifieds" },

    // Travel (40+ routes)
    { route: "/travel", section: "Travel", status: "live", description: "Travel hub" },
    { route: "/travel/planner", section: "Travel", status: "live", description: "Trip planner MVP" },
    { route: "/travel/destinations", section: "Travel", status: "live", description: "Destination directory" },
    { route: "/travel/usa-to-india", section: "Travel", status: "live", description: "USA to India guide" },
    { route: "/travel/country/[slug]", section: "Travel", status: "live", description: "63 country pages" },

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
