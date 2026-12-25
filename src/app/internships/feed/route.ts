import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return new NextResponse("Service unavailable", { status: 503 });

  const { searchParams } = new URL(request.url);
  const vertical = searchParams.get("vertical");
  const closing = searchParams.get("closing"); // "soon" for closing within 7 days

  const supabase = createClient(url, key);
  const today = new Date().toISOString().split("T")[0];

  let query = supabase
    .from("internships")
    .select("id,title,company,vertical,location,work_mode,term,pay,application_deadline,first_seen_at,apply_url,description")
    .is("retired_at", null)
    .or(`application_deadline.is.null,application_deadline.gte.${today}`)
    .order("first_seen_at", { ascending: false })
    .limit(50);

  if (vertical) query = query.eq("vertical", vertical);

  const { data } = await query;
  const postings = data || [];

  // Filter closing-soon if requested
  let items = postings;
  if (closing === "soon") {
    const weekOut = new Date();
    weekOut.setDate(weekOut.getDate() + 7);
    const weekStr = weekOut.toISOString().split("T")[0];
    items = postings.filter(p => p.application_deadline && p.application_deadline <= weekStr);
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zaxise.com";
  const feedTitle = vertical
    ? `Internships — ${vertical.split("-").map((w: string) => w[0].toUpperCase() + w.slice(1)).join(" ")} | Zaxise`
    : closing === "soon"
    ? "Internships — Closing Soon | Zaxise"
    : "Internships — Latest | Zaxise";

  const rssItems = items.map(p => {
    const desc = p.description ? p.description.slice(0, 300).replace(/&/g, "&amp;").replace(/</g, "&lt;") : "";
    const pubDate = new Date(p.first_seen_at + "T12:00:00").toUTCString();
    return `    <item>
      <title>${escape(p.title)} at ${escape(p.company)}</title>
      <link>${siteUrl}/internships/posting/${p.id}</link>
      <guid isPermaLink="true">${siteUrl}/internships/posting/${p.id}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${desc}${p.pay ? ` | Pay: ${escape(p.pay)}` : ""}${p.application_deadline ? ` | Deadline: ${p.application_deadline}` : ""}</description>
      <category>${p.vertical}</category>
    </item>`;
  }).join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${feedTitle}</title>
    <link>${siteUrl}/internships</link>
    <description>Verified internship postings updated daily.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteUrl}/internships/feed${vertical ? `?vertical=${vertical}` : closing ? `?closing=${closing}` : ""}" rel="self" type="application/rss+xml"/>
${rssItems}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

function escape(s: string): string {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
