"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { verplaatsPost } from "@/app/(app)/acties";
import {
  naarIso,
  plusDagen,
  statusInfo,
  uitIso,
  vandaag,
  formatTijd,
  type Post,
} from "@/lib/types";
import PlatformIcoon from "./PlatformIcoon";

const WEEKDAGEN = ["ma", "di", "wo", "do", "vr", "za", "zo"];

function titelVan(weergave: string, datum: string, start: string) {
  const [j, m] = datum.split("-").map(Number);
  if (weergave === "maand") {
    return new Intl.DateTimeFormat("nl-NL", { month: "long", year: "numeric", timeZone: "UTC" }).format(
      new Date(Date.UTC(j, m - 1, 1)),
    );
  }
  const f = (s: string) => {
    const [a, b, c] = s.split("-").map(Number);
    return new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", timeZone: "UTC" }).format(
      new Date(Date.UTC(a, b - 1, c)),
    );
  };
  return `${f(start)} – ${f(plusDagen(start, 6))}`;
}

function verschuifMaand(datum: string, n: number) {
  const [j, m] = datum.split("-").map(Number);
  const t = new Date(Date.UTC(j, m - 1 + n, 1));
  return t.toISOString().slice(0, 10);
}

export default function Kalender(props: {
  weergave: "maand" | "week";
  datum: string;
  start: string;
  aantal: number;
  posts: Post[];
  zonderDatum: Post[];
}) {
  const { weergave, datum, start, aantal } = props;
  const router = useRouter();
  const [posts, setPosts] = useState(props.posts);
  const [zonderDatum, setZonderDatum] = useState(props.zonderDatum);
  const [boven, setBoven] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [fout, setFout] = useState<string | null>(null);

  useEffect(() => setPosts(props.posts), [props.posts]);
  useEffect(() => setZonderDatum(props.zonderDatum), [props.zonderDatum]);

  const dagen = Array.from({ length: aantal }, (_, i) => plusDagen(start, i));
  const perDag = new Map<string, Post[]>();
  for (const p of posts) {
    if (!p.gepland_op) continue;
    const k = uitIso(p.gepland_op).datum;
    perDag.set(k, [...(perDag.get(k) ?? []), p]);
  }
  const huidigeMaand = datum.slice(0, 7);
  const vandaagStr = vandaag();

  const vorige = weergave === "maand" ? verschuifMaand(datum, -1) : plusDagen(datum, -7);
  const volgende = weergave === "maand" ? verschuifMaand(datum, 1) : plusDagen(datum, 7);
  const url = (w: string, d: string) => `/?weergave=${w}&datum=${d}`;

  function laatVallen(dag: string, e: React.DragEvent) {
    e.preventDefault();
    setBoven(null);
    const id = e.dataTransfer.getData("text/plain");
    const post = [...posts, ...zonderDatum].find((p) => p.id === id);
    if (!post) return;
    const tijd = post.gepland_op ? uitIso(post.gepland_op).tijd : "12:00";
    const nieuw = naarIso(dag, tijd);
    // Direct tonen, daarna opslaan
    setZonderDatum((z) => z.filter((p) => p.id !== id));
    setPosts((ps) => [...ps.filter((p) => p.id !== id), { ...post, gepland_op: nieuw }]);
    startTransition(async () => {
      try {
        await verplaatsPost(id, nieuw);
        router.refresh();
      } catch {
        setFout("Verplaatsen is niet gelukt. Probeer het opnieuw.");
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row">
      <section className="min-w-0 flex-1">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Link className="knop" href={url(weergave, vorige)} aria-label="Vorige">←</Link>
          <Link className="knop" href={url(weergave, vandaagStr)}>Vandaag</Link>
          <Link className="knop" href={url(weergave, volgende)} aria-label="Volgende">→</Link>
          <h1 className="ml-2 text-lg font-semibold capitalize">{titelVan(weergave, datum, start)}</h1>
          <div className="ml-auto flex overflow-hidden rounded-lg border border-stone-300 text-sm">
            {(["maand", "week"] as const).map((w) => (
              <Link key={w} href={url(w, datum)}
                className={`px-3 py-1.5 capitalize ${w === weergave ? "bg-stone-900 text-white" : "bg-white hover:bg-stone-100"}`}>
                {w}
              </Link>
            ))}
          </div>
        </div>
        {fout && <p className="mb-2 text-sm text-red-600">{fout}</p>}

        <div className="overflow-x-auto">
          <div className="grid min-w-[700px] grid-cols-7 overflow-hidden rounded-xl border border-stone-200 bg-stone-200 gap-px">
            {WEEKDAGEN.map((d) => (
              <div key={d} className="bg-stone-50 px-2 py-1 text-xs font-semibold uppercase text-stone-500">{d}</div>
            ))}
            {dagen.map((dag) => {
              const anderMaand = weergave === "maand" && dag.slice(0, 7) !== huidigeMaand;
              const lijst = (perDag.get(dag) ?? []).sort((a, b) => a.gepland_op!.localeCompare(b.gepland_op!));
              return (
                <div
                  key={dag}
                  onDragOver={(e) => { e.preventDefault(); setBoven(dag); }}
                  onDragLeave={() => setBoven((b) => (b === dag ? null : b))}
                  onDrop={(e) => laatVallen(dag, e)}
                  className={`group flex flex-col gap-1 p-1.5 ${weergave === "week" ? "min-h-[420px]" : "min-h-[120px]"} ${
                    boven === dag ? "bg-sky-50" : anderMaand ? "bg-stone-50" : "bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                      dag === vandaagStr ? "bg-stone-900 font-bold text-white" : anderMaand ? "text-stone-400" : "text-stone-600"
                    }`}>
                      {Number(dag.slice(8))}
                    </span>
                    <Link href={`/posts/nieuw?datum=${dag}`} title="Post toevoegen"
                      className="rounded px-1 text-stone-400 opacity-0 hover:bg-stone-100 group-hover:opacity-100">+</Link>
                  </div>
                  {lijst.map((p) => <PostKaartje key={p.id} post={p} />)}
                </div>
              );
            })}
          </div>
        </div>
        <p className="mt-2 text-xs text-stone-500">Tip: sleep een post naar een andere dag om hem te verplaatsen.</p>
      </section>

      <aside className="lg:w-64">
        <div className="kaart">
          <h2 className="mb-1 text-sm font-semibold">Ideeën zonder datum</h2>
          <p className="mb-3 text-xs text-stone-500">Sleep naar de kalender om in te plannen.</p>
          <div className="flex flex-col gap-1.5">
            {zonderDatum.length === 0 && <p className="text-xs text-stone-400">Nog niets hier.</p>}
            {zonderDatum.map((p) => <PostKaartje key={p.id} post={p} />)}
          </div>
          <Link href="/posts/nieuw" className="knop mt-3 w-full">+ Idee toevoegen</Link>
        </div>
      </aside>
    </div>
  );
}

function PostKaartje({ post }: { post: Post }) {
  const s = statusInfo(post.status);
  return (
    <Link
      href={`/posts/${post.id}`}
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", post.id)}
      className={`block cursor-grab rounded-md border px-1.5 py-1 text-xs leading-tight active:cursor-grabbing ${s.kleur}`}
      title={s.label}
    >
      <div className="flex items-center gap-1">
        {post.platforms.map((pl) => <PlatformIcoon key={pl} platform={pl} />)}
        {post.gepland_op && <span className="font-semibold">{formatTijd(post.gepland_op)}</span>}
      </div>
      <div className="truncate">{post.titel}</div>
    </Link>
  );
}
