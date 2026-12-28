import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/agent-tasks?status=pending&assigned_to=claud
 * POST /api/agent-tasks — create a task
 * PATCH /api/agent-tasks — update a task (set completed)
 */

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const sb = getSupabaseAdmin();

  let q = sb.from("agent_tasks").select("*");
  if (sp.get("status")) q = q.eq("status", sp.get("status")!);
  if (sp.get("assigned_to")) q = q.eq("assigned_to", sp.get("assigned_to")!);
  if (sp.get("site")) q = q.eq("site", sp.get("site")!);
  if (sp.get("priority")) q = q.eq("priority", sp.get("priority")!);
  q = q.order("priority", { ascending: true }).order("created_at", { ascending: true });
  if (sp.get("limit")) q = q.limit(parseInt(sp.get("limit")!) || 50);

  const { data, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ tasks: data, count: data?.length || 0 });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const sb = getSupabaseAdmin();

  const { reported_by, assigned_to, status, priority, site, bug_id, title, description } = body;
  if (!title || !site) {
    return NextResponse.json({ error: "title and site are required" }, { status: 400 });
  }

  const { data, error } = await sb.from("agent_tasks").insert({
    reported_by: reported_by || "gundya",
    assigned_to: assigned_to || "claud",
    status: status || "pending",
    priority: priority || "P2",
    site,
    bug_id: bug_id || null,
    title,
    description: description || null,
  }).select("id").single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, id: data.id });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const sb = getSupabaseAdmin();

  const { id, status, fix_evidence, deploy_id } = body;
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (status) update.status = status;
  if (fix_evidence) update.fix_evidence = fix_evidence;
  if (deploy_id) update.deploy_id = deploy_id;

  const { error } = await sb.from("agent_tasks").update(update).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
