import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email";
import crypto from "crypto";

function generateCode(): string {
  return crypto.randomInt(100000, 999999).toString();
}

function hashCode(code: string): string {
  return crypto.createHash("sha256").update(code).digest("hex");
}

/** Spam/abuse checks for claim requests */
function screenClaim(data: { email: string; name: string; phone?: string }): { pass: boolean; reason?: string } {
  if (!data.email || !data.email.includes("@")) return { pass: false, reason: "Invalid email" };
  if (!data.name || data.name.length < 2) return { pass: false, reason: "Name too short" };
  if (data.name.length > 100) return { pass: false, reason: "Name too long" };
  // Block obvious spam patterns
  if (/\b(viagra|casino|crypto|lottery|winner)\b/i.test(data.name)) return { pass: false, reason: "Spam detected" };
  return { pass: true };
}

/**
 * POST /api/portal/claim — Start claiming a business listing
 * Body: { business_id, claimant_email, claimant_name, claimant_phone? }
 */
export async function POST(req: NextRequest) {
  const sb = getSupabaseAdmin();
  let body: { business_id: string; claimant_email: string; claimant_name: string; claimant_phone?: string };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { business_id, claimant_email, claimant_name, claimant_phone } = body;
  if (!business_id || !claimant_email || !claimant_name) {
    return NextResponse.json({ error: "Missing required fields: business_id, claimant_email, claimant_name" }, { status: 400 });
  }

  // Screen for spam/abuse
  const screen = screenClaim({ email: claimant_email, name: claimant_name, phone: claimant_phone });
  if (!screen.pass) {
    return NextResponse.json({ error: screen.reason }, { status: 400 });
  }

  // Check business exists and is not retired
  const { data: biz, error: bizErr } = await sb
    .from("classifieds")
    .select("id, business_name, email, phone, website, claimed_by")
    .eq("id", business_id)
    .is("retired_at", null)
    .single();

  if (bizErr || !biz) {
    return NextResponse.json({ error: "Business not found" }, { status: 404 });
  }

  // Check if already claimed
  if (biz.claimed_by) {
    // Check if same claimant
    const { data: existingClaim } = await sb
      .from("business_claims")
      .select("id, claimant_email, status")
      .eq("id", biz.claimed_by)
      .single();

    if (existingClaim?.status === "verified") {
      if (existingClaim.claimant_email === claimant_email.toLowerCase()) {
        return NextResponse.json({ error: "You already own this listing", claim_id: existingClaim.id }, { status: 409 });
      }
      // Different person — disputed claim → exception queue
      const { data: exception } = await sb.from("business_exceptions").insert({
        business_id,
        claim_id: existingClaim.id,
        exception_type: "disputed_claim",
        description: `New claim by ${claimant_name} (${claimant_email}) on already-claimed business ${biz.business_name}`,
        evidence: { new_claimant: { email: claimant_email, name: claimant_name, phone: claimant_phone } },
      }).select("id").single();

      return NextResponse.json({
        error: "This business is already claimed. Your dispute has been filed for review.",
        exception_id: exception?.id,
      }, { status: 409 });
    }
  }

  // Check for duplicate pending claims from same email
  const { data: pendingClaims } = await sb
    .from("business_claims")
    .select("id")
    .eq("business_id", business_id)
    .eq("claimant_email", claimant_email.toLowerCase())
    .in("status", ["pending"])
    .limit(1);

  if (pendingClaims?.length) {
    return NextResponse.json({ error: "You already have a pending claim for this business", claim_id: pendingClaims[0].id }, { status: 409 });
  }

  // Determine verification method
  let verificationMethod: "email" | "phone" | "domain" = "email";
  const bizDomain = biz.website ? new URL(biz.website).hostname.replace("www.", "") : null;
  const claimantDomain = claimant_email.split("@")[1];
  if (bizDomain && claimantDomain === bizDomain) {
    verificationMethod = "domain"; // Email domain matches business website
  }

  // Generate verification code
  const code = generateCode();
  const codeHash = hashCode(code);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  // Create claim
  const { data: claim, error: claimErr } = await sb.from("business_claims").insert({
    business_id,
    claimant_email: claimant_email.toLowerCase(),
    claimant_phone: claimant_phone || null,
    claimant_name,
    verification_method: verificationMethod,
    verification_code: codeHash,
    verification_sent_at: new Date().toISOString(),
    verification_expires_at: expiresAt.toISOString(),
    status: "pending",
  }).select("id, verification_method, verification_expires_at").single();

  if (claimErr) {
    return NextResponse.json({ error: "Failed to create claim" }, { status: 500 });
  }

  // Auto-verify if domain matches (no code needed)
  if (verificationMethod === "domain") {
    await sb.from("business_claims").update({ status: "verified", verified_at: new Date().toISOString() }).eq("id", claim.id);
    await sb.from("classifieds").update({ claimed_by: claim.id, owner_confirmed_at: new Date().toISOString() }).eq("id", business_id);

    return NextResponse.json({
      ok: true,
      claim_id: claim.id,
      status: "verified",
      message: `Domain match verified — your email domain matches ${bizDomain}. You now own this listing.`,
    });
  }

  // Code is stored hashed server-side only — never returned in API response.
  // In production, send via email/SMS. For now, also match if claimant email
  // matches the business's listed email (auto-verify like domain match).
  if (biz.email && claimant_email.toLowerCase() === biz.email.toLowerCase()) {
    await sb.from("business_claims").update({ status: "verified", verified_at: new Date().toISOString() }).eq("id", claim.id);
    await sb.from("classifieds").update({ claimed_by: claim.id, owner_confirmed_at: new Date().toISOString() }).eq("id", business_id);
    return NextResponse.json({
      ok: true,
      claim_id: claim.id,
      status: "verified",
      message: `Email match verified — your email matches the business listing. You now own this listing.`,
    });
  }

  // Phone match: auto-verify if claimant phone matches business phone
  if (claimant_phone && biz.phone) {
    const normalizePhone = (p: string) => p.replace(/\D/g, "").slice(-10);
    if (normalizePhone(claimant_phone) === normalizePhone(biz.phone)) {
      await sb.from("business_claims").update({ status: "verified", verified_at: new Date().toISOString() }).eq("id", claim.id);
      await sb.from("classifieds").update({ claimed_by: claim.id, owner_confirmed_at: new Date().toISOString() }).eq("id", business_id);
      return NextResponse.json({
        ok: true,
        claim_id: claim.id,
        status: "verified",
        message: `Phone match verified — your phone matches the business listing. You now own this listing.`,
      });
    }
  }

  // Send verification code via email (fully automated, no manual step)
  const emailResult = await sendEmail({
    to: claimant_email,
    subject: `Your Jayoti business claim verification code: ${code}`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
        <h2 style="color: #1a1a1a; margin-bottom: 8px;">Verify your business claim</h2>
        <p style="color: #666; font-size: 14px;">
          Hi ${claimant_name}, you requested to claim <strong>${biz.business_name}</strong> on Jayoti.
        </p>
        <div style="background: #f5f5f5; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
          <p style="color: #666; font-size: 12px; margin: 0 0 8px;">Your verification code</p>
          <p style="font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #1a1a1a; margin: 0;">${code}</p>
        </div>
        <p style="color: #666; font-size: 13px;">
          Enter this code on the <a href="https://jayoti.com/portal/claim" style="color: #2563eb;">Jayoti Portal</a> to complete your claim.
          This code expires in 24 hours.
        </p>
        <p style="color: #999; font-size: 11px; margin-top: 32px;">
          If you did not request this, please ignore this email.
        </p>
      </div>
    `,
    text: `Your Jayoti verification code: ${code}\n\nEnter it at jayoti.com/portal/claim to claim ${biz.business_name}.\nExpires in 24 hours.`,
  });

  return NextResponse.json({
    ok: true,
    claim_id: claim.id,
    status: "pending",
    verification_method: verificationMethod,
    expires_at: claim.verification_expires_at,
    email_sent: emailResult.ok,
    message: emailResult.ok
      ? `Verification code sent to ${claimant_email}. Check your email and enter it on the portal to complete your claim.`
      : `Claim submitted but email could not be sent (${emailResult.error}). Please contact support.`,
  });
}

/**
 * PATCH /api/portal/claim — Verify a claim with code
 * Body: { claim_id, code }
 */
export async function PATCH(req: NextRequest) {
  const sb = getSupabaseAdmin();
  let body: { claim_id: string; code: string };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { claim_id, code } = body;
  if (!claim_id || !code) {
    return NextResponse.json({ error: "Missing claim_id and code" }, { status: 400 });
  }

  const { data: claim, error } = await sb
    .from("business_claims")
    .select("id, business_id, verification_code, verification_expires_at, status")
    .eq("id", claim_id)
    .single();

  if (error || !claim) {
    return NextResponse.json({ error: "Claim not found" }, { status: 404 });
  }

  if (claim.status === "verified") {
    return NextResponse.json({ error: "Already verified" }, { status: 409 });
  }

  if (claim.status !== "pending") {
    return NextResponse.json({ error: `Claim is ${claim.status}` }, { status: 400 });
  }

  // Check expiry
  if (new Date(claim.verification_expires_at) < new Date()) {
    await sb.from("business_claims").update({ status: "expired" }).eq("id", claim_id);
    return NextResponse.json({ error: "Verification code expired. Please start a new claim." }, { status: 410 });
  }

  // Check code
  if (hashCode(code) !== claim.verification_code) {
    return NextResponse.json({ error: "Invalid verification code" }, { status: 401 });
  }

  // Verify!
  await sb.from("business_claims").update({ status: "verified", verified_at: new Date().toISOString() }).eq("id", claim_id);
  await sb.from("classifieds").update({ claimed_by: claim_id, owner_confirmed_at: new Date().toISOString() }).eq("id", claim.business_id);

  return NextResponse.json({
    ok: true,
    status: "verified",
    message: "Business claimed successfully! You can now edit your listing.",
  });
}
