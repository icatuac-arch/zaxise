import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/** Screen offer content */
function screenOffer(data: { title: string; description?: string; image_url?: string }): { pass: boolean; reason?: string } {
  const text = `${data.title} ${data.description || ""}`.toLowerCase();
  if (/\b(viagra|casino|crypto|lottery|scam)\b/i.test(text)) return { pass: false, reason: "Content flagged as spam" };
  if (data.title.length < 3) return { pass: false, reason: "Title too short" };
  if (data.title.length > 200) return { pass: false, reason: "Title too long" };
  if (data.image_url && !data.image_url.startsWith("http")) return { pass: false, reason: "Invalid image URL" };
  return { pass: true };
}

/**
 * POST /api/portal/offers — Create a new offer (business owner)
 * Body: { claim_id, title, description?, offer_type?, discount_value?, conditions?, image_url?, expires_at }
 */
export async function POST(req: NextRequest) {
  const sb = getSupabaseAdmin();
  let body: {
    claim_id: string;
    title: string;
    description?: string;
    offer_type?: string;
    discount_value?: string;
    conditions?: string;
    image_url?: string;
    expires_at: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { claim_id, title, description, offer_type, discount_value, conditions, image_url, expires_at } = body;
  if (!claim_id || !title || !expires_at) {
    return NextResponse.json({ error: "Missing required fields: claim_id, title, expires_at" }, { status: 400 });
  }

  // Validate expiry is in the future
  const expiryDate = new Date(expires_at);
  if (isNaN(expiryDate.getTime()) || expiryDate <= new Date()) {
    return NextResponse.json({ error: "expires_at must be a future date" }, { status: 400 });
  }

  // Max 90 days
  const maxExpiry = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  if (expiryDate > maxExpiry) {
    return NextResponse.json({ error: "Offers cannot expire more than 90 days from now" }, { status: 400 });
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

  // Screen content
  const screen = screenOffer({ title, description, image_url });
  const screeningStatus = screen.pass ? "approved" : "flagged";

  if (!screen.pass) {
    await sb.from("business_exceptions").insert({
      business_id: claim.business_id,
      claim_id: claim.id,
      exception_type: "flagged_offer",
      description: `Offer flagged: ${screen.reason}`,
      evidence: { title, description, offer_type },
    });
  }

  // Create offer
  const { data: offer, error } = await sb.from("business_offers").insert({
    business_id: claim.business_id,
    title,
    description: description || null,
    offer_type: offer_type || "discount",
    discount_value: discount_value || null,
    conditions: conditions || null,
    image_url: image_url || null,
    expires_at: expiryDate.toISOString(),
    screening_status: screeningStatus,
    screening_reason: screen.pass ? null : screen.reason,
  }).select("id, title, expires_at, screening_status").single();

  if (error) {
    return NextResponse.json({ error: "Failed to create offer" }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    offer,
    message: screen.pass ? "Offer published!" : `Offer created but flagged for review: ${screen.reason}`,
  });
}

/**
 * DELETE /api/portal/offers — Deactivate an offer
 * Body: { claim_id, offer_id }
 */
export async function DELETE(req: NextRequest) {
  const sb = getSupabaseAdmin();
  let body: { claim_id: string; offer_id: string };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { claim_id, offer_id } = body;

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

  // Deactivate offer (soft delete)
  const { error } = await sb
    .from("business_offers")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("id", offer_id)
    .eq("business_id", claim.business_id);

  if (error) {
    return NextResponse.json({ error: "Failed to deactivate offer" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, message: "Offer deactivated" });
}
