import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { haalMedia, haalProfielen } from "@/lib/data";
import { formatDatumTijd, statusInfo, type Post, type Reactie } from "@/lib/types";
import PostFormulier from "@/components/PostFormulier";
import MediaBeheer from "@/components/MediaBeheer";
import PostenHulp from "@/components/PostenHulp";
import Reacties from "@/components/Reacties";
import VerwijderKnop from "@/components/VerwijderKnop";
import { bewaarPost } from "../../acties";

export default async function PostPagina({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ nieuw?: string }>;
}) {
  const { id } = await params;
  const { nieuw } = await searchParams;
  const supabase = await createClient();
  const { data: post } = await supabase.from("posts").select("*").eq("id", id).maybeSingle<Post>();
  if (!post) notFound();

  const [profielen, media, { data: reacties }] = await Promise.all([
    haalProfielen(),
    haalMedia(id),
    supabase.from("comments").select("*").eq("post_id", id).order("created_at"),
  ]);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const naamVan = (pid: string | null) => profielen.find((p) => p.id === pid)?.naam ?? "Onbekend";
  const s = statusInfo(post.status);

  return (
    <div>
      <Link href="/" className="text-sm text-stone-500 hover:underline">← Terug naar kalender</Link>
      <div className="mb-4 mt-1 flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold">{post.titel}</h1>
        <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${s.kleur}`}>{s.label}</span>
        <span className="text-sm text-stone-500">{formatDatumTijd(post.gepland_op)}</span>
      </div>
      {nieuw && (
        <p className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Post aangemaakt! Voeg hieronder afbeeldingen of video&apos;s toe.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <MediaBeheer postId={post.id} media={media} />
          <PostFormulier
            key={`${post.status}-${post.gepland_op}`}
            post={post}
            profielen={profielen}
            media={media}
            actie={bewaarPost.bind(null, post.id)}
          />
        </div>
        <div className="space-y-4">
          <PostenHulp post={post} media={media} />
          <Reacties
            postId={post.id}
            reacties={(reacties ?? []) as Reactie[]}
            naamVan={Object.fromEntries(profielen.map((p) => [p.id, p.naam]))}
            mijnId={user?.id ?? ""}
          />
          <div className="kaart text-xs text-stone-500">
            <p>Aangemaakt door {naamVan(post.auteur_id)} op {formatDatumTijd(post.created_at)}</p>
            {post.gepubliceerd_op && <p>Gepubliceerd op {formatDatumTijd(post.gepubliceerd_op)}</p>}
            <div className="mt-3"><VerwijderKnop postId={post.id} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
