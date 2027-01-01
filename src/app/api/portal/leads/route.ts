import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/** Spam detection for lead requests */
function spamScore(data: { name: string; email: string; message: string }): number {
  let score = 0;
  const text = `${data.name} ${data.message}`.toLowerCase();
  if (/\b(viagra|casino|crypto|lottery|winner|click here|buy now)\b/i.test(text)) score += 0.8;
  if ((text.match(/https?:\/\//g) || []).length > 2) score += 0.5;
  if (data.message.length < 10) score += 0.3;
  if (data.message.length > 5000) score += 0.4;
  if (/(.)\1{5,}/.test(data.message)) score += 0.3; // repeated chars
  if (!data.email.includes("@") || !data.email.includes(".")) score += 0.5;
  return Math.min(score, 1);
}

/**
 * POST /api/portal/leads — Submit a lead/inquiry to a business
 * Body: { business_id, requester_name, requester_email, requester_phone?, message, category?, event_date?, guest_count?, budget_range?, language_preference? }
 */
export async function POST(req: NextRequest) {
  const sb = getSupabaseAdmin();
  let body: {
    business_id: string;
    requester_name: string;
    requester_email: string;
    requester_phone?: string;
    message: string;
    category?: string;
    event_date?: string;
    guest_count?: number;
    budget_range?: string;
    language_preference?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { business_id, requester_name, requester_email, message } = body;
  if (!business_id || !requester_name || !requester_email || !message) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Check business exists
  const { data: biz } = await sb
    .from("classifieds")
    .select("id, business_name")
    .eq("id", business_id)
    .is("retired_at", null)
    .single();

  if (!biz) {
    return NextResponse.json({ error: "Business not found" }, { status: 404 });
  }

  // Spam check
  const score = spamScore({ name: requester_name, email: requester_email, message });
  const isSpam = score >= 0.7;

  if (isSpam) {
    // Still save but flag it
    await sb.from("business_leads").insert({
      business_id,
      requester_name,
      requester_email,
      requester_phone: body.requester_phone || null,
      message,
      category: body.category || null,
      event_date: body.event_date || null,
      guest_count: body.guest_count || null,
      budget_range: body.budget_range || null,
      language_preference: body.language_preference || null,
      spam_score: score,
      is_spam: true,
    });
    // Return success (don't tell spammer they were caught)
    return NextResponse.json({ ok: true, message: "Your inquiry has been sent!" });
  }

  // Rate limit: max 5 leads per email per day
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await sb
    .from("business_leads")
    .select("id", { count: "exact", head: true })
    .eq("requester_email", requester_email.toLowerCase())
    .gte("created_at", dayAgo);

  if ((count || 0) >= 5) {
    return NextResponse.json({ error: "Too many inquiries today. Please try again tomorrow." }, { status: 429 });
  }

  // Create lead
  const { data: lead, error } = await sb.from("business_leads").insert({
    business_id,
    requester_name,
    requester_email: requester_email.toLowerCase(),
    requester_phone: body.requester_phone || null,
    message,
    category: body.category || null,
    event_date: body.event_date || null,
    guest_count: body.guest_count || null,
    budget_range: body.budget_range || null,
    language_preference: body.language_preference || null,
    spam_score: score,
    is_spam: false,
  }).select("id").single();

  if (error) {
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    lead_id: lead?.id,
    message: `Your inquiry has been sent to ${biz.business_name}!`,
  });
}

/**
 * PATCH /api/portal/leads — Business responds to a lead
 * Body: { claim_id, lead_id, response }
 */
export async function PATCH(req: NextRequest) {
  const sb = getSupabaseAdmin();
  let body: { claim_id: string; lead_id: string; response: string };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { claim_id, lead_id, response } = body;
  if (!claim_id || !lead_id || !response) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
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

  // Update lead
  const { error } = await sb
    .from("business_leads")
    .update({
      status: "responded",
      response,
      responded_at: new Date().toISOString(),
    })
    .eq("id", lead_id)
    .eq("business_id", claim.business_id);

  if (error) {
    return NextResponse.json({ error: "Failed to respond" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, message: "Response sent" });
}
