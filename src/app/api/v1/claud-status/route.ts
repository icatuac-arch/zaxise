import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/v1/claud-status
 * Read-only heartbeat/status for Claud (Claude Code agent).
 * Protected: requires ?key= matching SUPABASE_SERVICE_ROLE_KEY prefix (first 12 chars).
 */
export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const authToken = serviceKey.slice(0, 12);

  if (!key || key !== authToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
