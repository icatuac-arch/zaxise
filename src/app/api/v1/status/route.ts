import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/v1/status
 * Operational dashboard — record counts, freshness, deployment info.
 */
export async function GET() {
  const sb = getSupabaseAdmin();
  const counts: Record<string, { count: number; error?: string }> = {};

  const tables = ["internships", "tech_deals", "travel_entities", "classifieds", "agent_messages"];

  for (const table of tables) {
    try {
      const { count, error } = await sb.from(table).select("*", { count: "exact", head: true });
      counts[table] = { count: count ?? 0, error: error?.message };
    } catch (e) {
      counts[table] = { count: 0, error: String(e) };
    }
  }

  // Theme
  let activeTheme = "luminous-blue";
  try {
    const { data } = await sb.from("site_appearance").select("active_theme").limit(1).single();
    if (data) activeTheme = data.active_theme;
  } catch {}

  // Appearance history count
  let historyCount = 0;
  try {
    const { count } = await sb.from("appearance_history").select("*", { count: "exact", head: true });
    historyCount = count ?? 0;
  } catch {}

  return NextResponse.json({
    status: "operational",
    deployment: {
      sha: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) || "local",
      env: process.env.VERCEL_ENV || "development",
      region: process.env.VERCEL_REGION || "unknown",
    },
    data: counts,
    appearance: {
      activeTheme,
      historyCount,
    },
    meta: {
      asOf: new Date().toISOString(),
      requestId: crypto.randomUUID(),
    },
  });
}
