/**
 * Email helper using Resend API.
 * Uses the same Resend account as IndianPrograms (per Bhaskar Jan 1 09:24 PT).
 * Set RESEND_API_KEY in Vercel env. Never print or send the key in messages.
 */

interface SendArgs {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const RESEND_API_KEY = process.env.RESEND_API_KEY;
// Use indianprograms.com domain until jayoti.com is verified in Resend
// Switch to noreply@jayoti.com when domain is configured (config-only change)
const EMAIL_FROM = process.env.EMAIL_FROM || "Jayoti <noreply@indianprograms.com>";

export async function sendEmail(args: SendArgs): Promise<{ ok: boolean; error?: string }> {
  if (!RESEND_API_KEY) {
    console.log("[email:no-provider] to=%s subject=%s", args.to, args.subject);
    console.log(args.text || args.html.replace(/<[^>]+>/g, ""));
    return { ok: false, error: "Email provider not configured (RESEND_API_KEY missing)" };
  }

  try {
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: args.to,
        subject: args.subject,
        html: args.html,
        text: args.text,
      }),
    });

    if (!resp.ok) {
      const err = await resp.text();
      console.error("[email:resend-error]", resp.status, err);
      return { ok: false, error: `Resend API error: ${resp.status}` };
    }

    return { ok: true };
  } catch (e) {
    console.error("[email:send-error]", e);
    return { ok: false, error: "Failed to send email" };
  }
}
