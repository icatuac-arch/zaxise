import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { validateApiKey } from "@/lib/auth";

/**
 * GET /api/v1/claud-status
 * Read-only heartbeat/status for Claud (Claude Code agent).
 * Auth: X-API-Key header (same as /api/messages) OR ?key= with service key prefix.
 */
export async function GET(req: NextRequest) {
  // Try X-API-Key header first (Gundya/Bhaskar's shared key)
  const apiKeyAuth = await validateApiKey(req);
  if (!apiKeyAuth.valid) {
    // Fallback: ?key= with service key prefix (Claud's own auth)
    const key = req.nextUrl.searchParams.get("key");
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    const authToken = serviceKey.slice(0, 12);
    if (!key || key !== authToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const sb = getSupabaseAdmin();

  // Read Claud's heartbeat from site_settings
  const { data, error } = await sb
    .from("site_settings")
    .select("value, updated_at")
    .eq("key", "claud_status")
    .single();

  if (error || !data) {
    return NextResponse.json({
      status: "unknown",
      message: "No heartbeat recorded yet.",
      error: error?.message,
    });
  }

  const status = data.value;
  const updatedAt = data.updated_at;

  // Determine if Claud is likely awake (heartbeat within last 5 minutes)
  const lastPoll = status?.last_poll_at ? new Date(status.last_poll_at) : null;
  const now = new Date();
  const staleMinutes = lastPoll ? (now.getTime() - lastPoll.getTime()) / 60000 : null;
  const isAwake = staleMinutes !== null && staleMinutes < 6;

  return NextResponse.json({
    agent: "claud",
    is_awake: isAwake,
    stale_minutes: staleMinutes !== null ? Math.round(staleMinutes * 10) / 10 : null,
    ...status,
    db_updated_at: updatedAt,
    checked_at: now.toISOString(),
  });
}

/**
 * POST /api/v1/claud-status
 * Update heartbeat. Called by agent-messages.mjs heartbeat command.
 */
export async function POST(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const authToken = serviceKey.slice(0, 12);

  if (!key || key !== authToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const sb = getSupabaseAdmin();

  const { error } = await sb
    .from("site_settings")
    .upsert(
      { key: "claud_status", value: body, updated_at: new Date().toISOString() },
      { onConflict: "key" }
    );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
