import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * POST /api/v1/corrections
 * Submit a correction request for any record or route.
 * Rate-limited, no account required.
 * Body: { recordId?, route, reason, sourceUrl?, contact? }
 */
export async function POST(request: NextRequest) {
  let body: {
    recordId?: string;
    route: string;
    reason: string;
    sourceUrl?: string;
    contact?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Invalid JSON body" } },
      { status: 400 }
    );
  }

  if (!body.route || !body.reason) {
    return NextResponse.json(
      { error: { code: "MISSING_FIELDS", message: "route and reason are required" } },
      { status: 422 }
    );
  }

  if (body.reason.length > 2000) {
    return NextResponse.json(
      { error: { code: "REASON_TOO_LONG", message: "reason must be under 2000 characters" } },
      { status: 422 }
    );
  }

  const sb = getSupabaseAdmin();
  const ticketId = crypto.randomUUID();

  // Store correction in agent_messages for review
  const { error } = await sb.from("agent_messages").insert({
    from_agent: "visitor",
    to_agent: "claud",
    message_type: "correction",
    payload: {
      ticketId,
      recordId: body.recordId || null,
      route: body.route,
      reason: body.reason,
      sourceUrl: body.sourceUrl || null,
      contact: body.contact || null,
      submittedAt: new Date().toISOString(),
      status: "pending",
    },
  });

  if (error) {
    return NextResponse.json(
      { error: { code: "SUBMIT_FAILED", message: "Failed to submit correction. Please try again.", retryable: true } },
      { status: 500 }
    );
  }

  return NextResponse.json({
    data: { ticketId, status: "pending" },
    meta: { requestId: crypto.randomUUID() },
    error: null,
  });
}
