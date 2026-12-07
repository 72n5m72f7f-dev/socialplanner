import { createClient } from "@/lib/supabase/server";
import type { Media, Profiel } from "@/lib/types";

export async function haalProfielen(): Promise<Profiel[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id, naam, email").order("naam");
  return data ?? [];
}

/** Media van een post, met tijdelijke links om te bekijken en te downloaden */
export async function haalMedia(postId: string): Promise<(Media & { downloadUrl?: string })[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("post_media")
    .select("*")
    .eq("post_id", postId)
    .order("volgorde")
    .order("created_at");
  if (!data?.length) return [];
  const bucket = supabase.storage.from("media");
  const { data: links } = await bucket.createSignedUrls(data.map((m) => m.pad), 60 * 60);
  return Promise.all(
    data.map(async (m, i) => {
      const { data: dl } = await bucket.createSignedUrl(m.pad, 60 * 60, { download: m.bestandsnaam });
      return { ...m, url: links?.[i]?.signedUrl ?? undefined, downloadUrl: dl?.signedUrl };
    }),
  );
}
