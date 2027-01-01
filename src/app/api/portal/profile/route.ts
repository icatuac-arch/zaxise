import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/** Screening checks for profile edits */
function screenEdit(data: Record<string, unknown>): { pass: boolean; reason?: string } {
  const text = JSON.stringify(data).toLowerCase();
  // Spam/profanity check
  if (/\b(viagra|casino|crypto|lottery|winner|fuck|shit|ass)\b/i.test(text)) {
    return { pass: false, reason: "Content flagged for review" };
  }
  // URL injection check
  const urlCount = (text.match(/https?:\/\//g) || []).length;
  if (urlCount > 5) return { pass: false, reason: "Too many URLs" };
  return { pass: true };
}

/**
 * GET /api/portal/profile?claim_id=...
 * Get the business profile for an owner
 */
export async function GET(req: NextRequest) {
  const sb = getSupabaseAdmin();
  const claimId = req.nextUrl.searchParams.get("claim_id");

  if (!claimId) {
    return NextResponse.json({ error: "Missing claim_id" }, { status: 400 });
  }

  // Verify claim is valid
  const { data: claim } = await sb
    .from("business_claims")
    .select("id, business_id, claimant_email, status")
    .eq("id", claimId)
    .eq("status", "verified")
    .single();

  if (!claim) {
    return NextResponse.json({ error: "Invalid or unverified claim" }, { status: 403 });
  }

  // Get business profile
  const { data: biz } = await sb
    .from("classifieds")
    .select("*")
    .eq("id", claim.business_id)
    .single();

  if (!biz) {
    return NextResponse.json({ error: "Business not found" }, { status: 404 });
  }

  // Get active offers
  const { data: offers } = await sb
    .from("business_offers")
    .select("*")
    .eq("business_id", claim.business_id)
    .eq("is_active", true)
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false });

  // Get recent leads
  const { data: leads } = await sb
    .from("business_leads")
    .select("id, requester_name, message, category, event_date, status, created_at")
    .eq("business_id", claim.business_id)
    .eq("is_spam", false)
    .order("created_at", { ascending: false })
    .limit(20);

  return NextResponse.json({
    business: biz,
    offers: offers || [],
    leads: leads || [],
    claim: { id: claim.id, email: claim.claimant_email },
  });
}

/**
 * PATCH /api/portal/profile
 * Update business profile (owner only)
 * Body: { claim_id, updates: { description?, phone?, email?, website?, hours?, languages_spoken?, price_hint?, service_area?, photo_gallery? } }
 */
export async function PATCH(req: NextRequest) {
  const sb = getSupabaseAdmin();
  let body: { claim_id: string; updates: Record<string, unknown> };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { claim_id, updates } = body;
  if (!claim_id || !updates) {
    return NextResponse.json({ error: "Missing claim_id and updates" }, { status: 400 });
  }

  // Verify claim
  const { data: claim } = await sb
    .from("business_claims")
    .select("id, business_id, status")
    .eq("id", claim_id)
    .eq("status", "verified")
    .single();

  if (!claim) {
    return NextResponse.json({ error: "Invalid or unverified claim" }, { status: 403 });
  }

  // Screen the edit
  const screen = screenEdit(updates);
  if (!screen.pass) {
    // Flag for review
    await sb.from("business_exceptions").insert({
      business_id: claim.business_id,
      claim_id: claim.id,
      exception_type: "flagged_edit",
      description: `Edit flagged: ${screen.reason}`,
      evidence: { updates },
    });
    return NextResponse.json({ error: `Edit flagged for review: ${screen.reason}` }, { status: 422 });
  }

  // Allowlisted fields only
  const allowed = ["description", "phone", "email", "website", "hours", "languages_spoken", "price_hint", "service_area", "photo_gallery", "price_range"];
  const safeUpdates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in updates) safeUpdates[key] = updates[key];
  }

  if (Object.keys(safeUpdates).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  // Validate photo_gallery URLs
  if (safeUpdates.photo_gallery) {
    const gallery = safeUpdates.photo_gallery as string[];
    if (!Array.isArray(gallery) || gallery.length > 20) {
      return NextResponse.json({ error: "photo_gallery must be an array of up to 20 URLs" }, { status: 400 });
    }
    for (const url of gallery) {
      if (typeof url !== "string" || !url.startsWith("http")) {
        return NextResponse.json({ error: "Invalid photo URL" }, { status: 400 });
      }
    }
  }

  safeUpdates.updated_at = new Date().toISOString();

  const { error } = await sb
    .from("classifieds")
    .update(safeUpdates)
    .eq("id", claim.business_id);

  if (error) {
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, message: "Profile updated successfully" });
}
