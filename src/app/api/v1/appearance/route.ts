import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { DEFAULT_THEME } from "@/lib/theme";

/**
 * GET /api/v1/appearance
 * Public endpoint — returns the active theme.
 * Cached for 60s, revalidated on publish.
 */
export async function GET() {
  try {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("site_appearance")
      .select("active_theme, updated_at")
      .limit(1)
      .single();

    if (error || !data) {
      // Table doesn't exist or no data — return default
      return NextResponse.json(
        { theme: DEFAULT_THEME, updatedAt: null },
        {
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
          },
        }
      );
    }

    return NextResponse.json(
      { theme: data.active_theme, updatedAt: data.updated_at },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch {
    return NextResponse.json({ theme: DEFAULT_THEME, updatedAt: null });
  }
}
