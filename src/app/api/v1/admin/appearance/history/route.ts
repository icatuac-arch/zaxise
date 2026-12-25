import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const ADMIN_KEY = process.env.NEXT_PUBLIC_ADMIN_KEY;

/**
 * GET /api/v1/admin/appearance/history
 * Returns theme change history (most recent first).
 */
export async function GET(request: NextRequest) {
  const key =
    request.headers.get("x-admin-key") ||
    new URL(request.url).searchParams.get("key");

  if (!ADMIN_KEY || key !== ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("appearance_history")
    .select("id, old_theme, new_theme, changed_at, changed_by")
    .order("changed_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ history: [], error: error.message });
  }

  return NextResponse.json({ history: data ?? [] });
}
