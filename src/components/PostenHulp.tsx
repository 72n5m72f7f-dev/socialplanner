"use client";

import { useState, useTransition } from "react";
import { zetStatus } from "@/app/(app)/acties";
import type { Media, Post } from "@/lib/types";

export default function PostenHulp({ post, media }: { post: Post; media: (Media & { downloadUrl?: string })[] }) {
  const [gekopieerd, setGekopieerd] = useState(false);
  const [bezig, startTransition] = useTransition();

  async function kopieer() {
    await navigator.clipboard.writeText(post.tekst);
    setGekopieerd(true);
    setTimeout(() => setGekopieerd(false), 2000);
  }

  function downloadAlles() {
    media.forEach((m, i) => {
      if (!m.downloadUrl) return;
      setTimeout(() => {
        const a = document.createElement("a");
        a.href = m.downloadUrl!;
        a.download = m.bestandsnaam;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }, i * 400);
    });
  }

  const gepubliceerd = post.status === "gepubliceerd";

  return (
    <div className="kaart space-y-3">
      <h2 className="text-sm font-semibold">Zelf posten</h2>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-stone-600">
        <li>Kopieer de tekst en download de media.</li>
        <li>Open Instagram/Facebook (of Meta Business Suite) en plaats de post.</li>
        <li>Klik op &quot;Markeer als gepubliceerd&quot;.</li>
      </ol>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="knop" onClick={kopieer} disabled={!post.tekst}>
          {gekopieerd ? "Gekopieerd ✓" : "Kopieer tekst"}
        </button>
        <button type="button" className="knop" onClick={downloadAlles} disabled={media.length === 0}>
          Download media ({media.length})
        </button>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-stone-100 pt-3">
        {post.platforms.includes("facebook") && (
          <a className="text-xs text-stone-500 underline" href="https://business.facebook.com/latest/composer" target="_blank" rel="noreferrer">
            Meta Business Suite openen
          </a>
        )}
      </div>
      {gepubliceerd ? (
        <button type="button" className="knop w-full" disabled={bezig}
          onClick={() => startTransition(() => zetStatus(post.id, "gepland"))}>
          Toch nog niet gepubliceerd
        </button>
      ) : (
        <button type="button" className="knop-primair w-full bg-emerald-700 hover:bg-emerald-600" disabled={bezig}
          onClick={() => startTransition(() => zetStatus(post.id, "gepubliceerd"))}>
          ✓ Markeer als gepubliceerd
        </button>
      )}
    </div>
  );
}
