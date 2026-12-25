import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { DEFAULT_THEME, isValidTheme, THEMES, type ThemeId } from "@/lib/theme";

const ADMIN_KEY = process.env.NEXT_PUBLIC_ADMIN_KEY;

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function checkAuth(request: NextRequest): boolean {
  const key =
    request.headers.get("x-admin-key") ||
    new URL(request.url).searchParams.get("key");
  return !!ADMIN_KEY && key === ADMIN_KEY;
}

/**
 * GET /api/v1/admin/appearance
 * Returns current theme + all available themes.
 */
export async function GET(request: NextRequest) {
  if (!checkAuth(request)) return unauthorized();

  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("site_appearance")
    .select("active_theme, updated_at, updated_by")
    .limit(1)
    .single();

  return NextResponse.json({
    activeTheme: data?.active_theme ?? DEFAULT_THEME,
    updatedAt: data?.updated_at ?? null,
    updatedBy: data?.updated_by ?? "system",
    themes: THEMES,
  });
}

/**
 * PATCH /api/v1/admin/appearance
 * Publish a new theme. Body: { theme: "ocean-blue" }
 */
export async function PATCH(request: NextRequest) {
  if (!checkAuth(request)) return unauthorized();

  let body: { theme?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const newTheme = body.theme;
  if (!newTheme || !isValidTheme(newTheme)) {
    return NextResponse.json(
      { error: `Invalid theme. Must be one of: ${Object.keys(THEMES).join(", ")}` },
      { status: 422 }
    );
  }

  const sb = getSupabaseAdmin();

  // Get current theme
  const { data: current } = await sb
    .from("site_appearance")
    .select("id, active_theme")
    .limit(1)
    .single();

  const oldTheme = (current?.active_theme ?? DEFAULT_THEME) as ThemeId;

  if (oldTheme === newTheme) {
    return NextResponse.json({ message: "Theme unchanged", theme: newTheme });
  }

  // Update or insert
  if (current?.id) {
    const { error } = await sb
      .from("site_appearance")
      .update({
        active_theme: newTheme,
        updated_at: new Date().toISOString(),
        updated_by: "admin",
      })
      .eq("id", current.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } else {
    const { error } = await sb.from("site_appearance").insert({
      active_theme: newTheme,
      updated_by: "admin",
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  // Log to history
  await sb.from("appearance_history").insert({
    old_theme: oldTheme,
    new_theme: newTheme,
    changed_by: "admin",
  });

  return NextResponse.json({
    message: "Theme published",
    theme: newTheme,
    previous: oldTheme,
  });
}
