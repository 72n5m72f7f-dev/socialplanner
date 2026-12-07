"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { verwijderMedia } from "@/app/(app)/acties";
import type { Media } from "@/lib/types";

const MAX_MB = 50; // gratis Supabase-limiet per bestand

export default function MediaBeheer({ postId, media }: { postId: string; media: Media[] }) {
  const router = useRouter();
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function upload(bestanden: FileList | null) {
    if (!bestanden?.length) return;
    setBezig(true);
    setFout(null);
    const supabase = createClient();
    let volgorde = media.length;
    for (const f of Array.from(bestanden)) {
      if (!f.type.startsWith("image/") && !f.type.startsWith("video/")) {
        setFout(`${f.name}: alleen afbeeldingen en video's.`);
        continue;
      }
      if (f.size > MAX_MB * 1024 * 1024) {
        setFout(`${f.name} is groter dan ${MAX_MB} MB.`);
        continue;
      }
      const veiligeNaam = f.name.replace(/[^\w.-]+/g, "_");
      const pad = `${postId}/${crypto.randomUUID()}-${veiligeNaam}`;
      const { error } = await supabase.storage.from("media").upload(pad, f, { contentType: f.type });
      if (error) {
        setFout(`Uploaden van ${f.name} mislukt: ${error.message}`);
        continue;
      }
      await supabase.from("post_media").insert({
        post_id: postId,
        pad,
        bestandsnaam: f.name,
        type: f.type,
        volgorde: volgorde++,
      });
    }
    setBezig(false);
    router.refresh();
  }

  return (
    <div className="kaart">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Afbeeldingen &amp; video&apos;s</h2>
        <label className={`knop cursor-pointer ${bezig ? "pointer-events-none opacity-50" : ""}`}>
          {bezig ? "Uploaden…" : "+ Toevoegen"}
          <input type="file" accept="image/*,video/*" multiple className="hidden"
            onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
        </label>
      </div>
      {fout && <p className="mb-2 text-sm text-red-600">{fout}</p>}
      {media.length === 0 ? (
        <p className="text-sm text-stone-400">Nog geen media.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {media.map((m) => (
            <div key={m.id} className="group relative aspect-square overflow-hidden rounded-lg bg-stone-100">
              {m.type.startsWith("video") ? (
                <video src={m.url} className="h-full w-full object-cover" muted />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.url} alt={m.bestandsnaam} className="h-full w-full object-cover" />
              )}
              <button
                type="button"
                onClick={() => {
                  if (confirm("Dit bestand verwijderen?"))
                    startTransition(async () => { await verwijderMedia(postId, m.id); router.refresh(); });
                }}
                className="absolute right-1 top-1 rounded-full bg-black/60 px-2 text-xs text-white opacity-0 group-hover:opacity-100"
                aria-label="Verwijderen"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
