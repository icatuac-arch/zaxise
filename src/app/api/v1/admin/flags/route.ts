import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const ADMIN_KEY = process.env.NEXT_PUBLIC_ADMIN_KEY;

function checkAuth(request: NextRequest): boolean {
  const key = request.headers.get("x-admin-key") || new URL(request.url).searchParams.get("key");
  return !!ADMIN_KEY && key === ADMIN_KEY;
}

/**
 * GET /api/v1/admin/flags
 * Returns all feature flags.
 */
export async function GET(request: NextRequest) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("feature_flags")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ flags: data ?? [] });
}

/**
 * PATCH /api/v1/admin/flags
 * Toggle a feature flag. Body: { key: "module_near_me", enabled: false }
 */
export async function PATCH(request: NextRequest) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { key?: string; enabled?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.key || typeof body.enabled !== "boolean") {
    return NextResponse.json({ error: "key and enabled (boolean) are required" }, { status: 422 });
  }

  const sb = getSupabaseAdmin();
  const { error } = await sb
    .from("feature_flags")
    .update({ enabled: body.enabled, updated_at: new Date().toISOString() })
    .eq("key", body.key);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: `Flag ${body.key} set to ${body.enabled}`, key: body.key, enabled: body.enabled });
}
