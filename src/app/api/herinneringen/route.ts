import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { formatDatumTijd } from "@/lib/types";

// Wordt elke 15 minuten aangeroepen (zie .github/workflows/herinneringen.yml).
// Stuurt een e-mail voor posts die binnen het komende uur geplaatst moeten worden.
const VOORUIT_MINUTEN = 60;

export async function GET(request: Request) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}` || !process.env.CRON_SECRET) {
    return NextResponse.json({ fout: "Geen toegang" }, { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
  const resend = new Resend(process.env.RESEND_API_KEY);
  const app = (process.env.APP_URL ?? "").replace(/\/$/, "");
  const van = process.env.HERINNERING_AFZENDER ?? "Socialplanner <onboarding@resend.dev>";

  const nu = new Date();
  const tot = new Date(nu.getTime() + VOORUIT_MINUTEN * 60_000);

  const { data: posts, error } = await supabase
    .from("posts")
    .select("id, titel, tekst, platforms, gepland_op, status, verantwoordelijke_id")
    .in("status", ["goedgekeurd", "gepland"])
    .is("herinnering_verstuurd_op", null)
    .gte("gepland_op", new Date(nu.getTime() - 30 * 60_000).toISOString())
    .lte("gepland_op", tot.toISOString());
  if (error) return NextResponse.json({ fout: error.message }, { status: 500 });

  const { data: profielen } = await supabase.from("profiles").select("id, naam, email");
  const iedereen = (profielen ?? []).map((p) => p.email);

  let verstuurd = 0;
  for (const post of posts ?? []) {
    const verantwoordelijke = profielen?.find((p) => p.id === post.verantwoordelijke_id);
    // Wie de post moet plaatsen krijgt de mail; is er niemand toegewezen, dan het hele team.
    const aan = verantwoordelijke ? [verantwoordelijke.email] : iedereen;
    if (!aan.length) continue;

    const platforms = post.platforms.map((p: string) => (p === "facebook" ? "Facebook" : "Instagram")).join(" + ");
    const { error: mailFout } = await resend.emails.send({
      from: van,
      to: aan,
      subject: `⏰ Posten om ${formatDatumTijd(post.gepland_op)}: ${post.titel}`,
      html: `
        <p>Hoi${verantwoordelijke ? " " + verantwoordelijke.naam : ""},</p>
        <p>De post <strong>${escape(post.titel)}</strong> staat gepland voor
        <strong>${formatDatumTijd(post.gepland_op)}</strong> op ${platforms}.</p>
        <blockquote style="border-left:3px solid #ddd;padding-left:12px;color:#444;white-space:pre-wrap">${escape(post.tekst)}</blockquote>
        <p><a href="${app}/posts/${post.id}">Open de post om tekst te kopiëren en media te downloaden →</a></p>
      `,
    });
    if (mailFout) continue;
    await supabase.from("posts").update({ herinnering_verstuurd_op: nu.toISOString() }).eq("id", post.id);
    verstuurd++;
  }

  return NextResponse.json({ gecontroleerd: posts?.length ?? 0, verstuurd });
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
