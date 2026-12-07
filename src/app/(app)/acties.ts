"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { naarIso, type Platform, type Status, STATUSSEN } from "@/lib/types";

async function metGebruiker() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

function leesFormulier(form: FormData) {
  const platforms = form.getAll("platforms").map(String) as Platform[];
  const datum = String(form.get("datum") || "");
  const tijd = String(form.get("tijd") || "");
  const status = String(form.get("status") || "idee") as Status;
  if (!STATUSSEN.some((s) => s.waarde === status)) throw new Error("Ongeldige status");
  return {
    titel: String(form.get("titel") || "").trim() || "Naamloze post",
    tekst: String(form.get("tekst") || ""),
    notities: String(form.get("notities") || ""),
    platforms: platforms.length ? platforms : (["instagram"] as Platform[]),
    status,
    gepland_op: datum ? naarIso(datum, tijd) : null,
    verantwoordelijke_id: String(form.get("verantwoordelijke_id") || "") || null,
  };
}

export async function maakPost(form: FormData) {
  const { supabase, user } = await metGebruiker();
  const { data, error } = await supabase
    .from("posts")
    .insert({ ...leesFormulier(form), auteur_id: user.id })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect(`/posts/${data.id}?nieuw=1`);
}

export async function bewaarPost(id: string, form: FormData) {
  const { supabase } = await metGebruiker();
  const velden = leesFormulier(form);
  const { data: oud } = await supabase.from("posts").select("gepland_op").eq("id", id).single();
  const tijdGewijzigd =
    (oud?.gepland_op ? new Date(oud.gepland_op).getTime() : null) !==
    (velden.gepland_op ? new Date(velden.gepland_op).getTime() : null);
  const { error } = await supabase
    .from("posts")
    .update({
      ...velden,
      gepubliceerd_op: velden.status === "gepubliceerd" ? new Date().toISOString() : null,
      // Nieuwe tijd? Dan mag er opnieuw een herinnering verstuurd worden.
      ...(tijdGewijzigd ? { herinnering_verstuurd_op: null } : {}),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function zetStatus(id: string, status: Status) {
  const { supabase } = await metGebruiker();
  const { error } = await supabase
    .from("posts")
    .update({
      status,
      gepubliceerd_op: status === "gepubliceerd" ? new Date().toISOString() : null,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function verplaatsPost(id: string, nieuweIso: string) {
  const { supabase } = await metGebruiker();
  const { error } = await supabase
    .from("posts")
    .update({ gepland_op: nieuweIso, herinnering_verstuurd_op: null })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function verwijderPost(id: string) {
  const { supabase } = await metGebruiker();
  const { data: media } = await supabase.from("post_media").select("pad").eq("post_id", id);
  if (media?.length) await supabase.storage.from("media").remove(media.map((m) => m.pad));
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function plaatsReactie(postId: string, form: FormData) {
  const { supabase, user } = await metGebruiker();
  const tekst = String(form.get("tekst") || "").trim();
  if (!tekst) return;
  const { error } = await supabase
    .from("comments")
    .insert({ post_id: postId, auteur_id: user.id, tekst });
  if (error) throw new Error(error.message);
  revalidatePath(`/posts/${postId}`);
}

export async function verwijderReactie(postId: string, id: string) {
  const { supabase } = await metGebruiker();
  await supabase.from("comments").delete().eq("id", id);
  revalidatePath(`/posts/${postId}`);
}

export async function verwijderMedia(postId: string, mediaId: string) {
  const { supabase } = await metGebruiker();
  const { data } = await supabase.from("post_media").select("pad").eq("id", mediaId).single();
  if (data) await supabase.storage.from("media").remove([data.pad]);
  await supabase.from("post_media").delete().eq("id", mediaId);
  revalidatePath(`/posts/${postId}`);
}

export async function uitloggen() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
