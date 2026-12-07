import { createClient } from "@/lib/supabase/server";
import { naarIso, plusDagen, vandaag, weekdagMaandagIs0, type Post } from "@/lib/types";
import Kalender from "@/components/Kalender";

type Zoek = Promise<{ weergave?: string; datum?: string }>;

export default async function KalenderPagina({ searchParams }: { searchParams: Zoek }) {
  const { weergave: w, datum: d } = await searchParams;
  const weergave = w === "week" ? "week" : "maand";
  const datum = d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : vandaag();

  // Bepaal welke dagen zichtbaar zijn (weken beginnen op maandag)
  let start: string;
  let aantal: number;
  if (weergave === "week") {
    start = plusDagen(datum, -weekdagMaandagIs0(datum));
    aantal = 7;
  } else {
    const eerste = datum.slice(0, 8) + "01";
    start = plusDagen(eerste, -weekdagMaandagIs0(eerste));
    aantal = 42;
  }
  const eind = plusDagen(start, aantal);

  const supabase = await createClient();
  const [{ data: posts }, { data: zonderDatum }] = await Promise.all([
    supabase
      .from("posts")
      .select("*")
      .gte("gepland_op", naarIso(start, "00:00"))
      .lt("gepland_op", naarIso(eind, "00:00"))
      .order("gepland_op"),
    supabase
      .from("posts")
      .select("*")
      .is("gepland_op", null)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <Kalender
      weergave={weergave}
      datum={datum}
      start={start}
      aantal={aantal}
      posts={(posts ?? []) as Post[]}
      zonderDatum={(zonderDatum ?? []) as Post[]}
    />
  );
}
