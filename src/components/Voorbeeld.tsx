import type { Media, Platform } from "@/lib/types";

function MediaWeergave({ m, className }: { m: Media; className: string }) {
  if (!m.url) return null;
  return m.type.startsWith("video") ? (
    <video src={m.url} className={className} muted controls />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={m.url} alt={m.bestandsnaam} className={className} />
  );
}

function TekstMetTags({ tekst }: { tekst: string }) {
  return (
    <>
      {tekst.split(/(\s+)/).map((w, i) =>
        /^[#@][\p{L}\p{N}_.]+/u.test(w) ? <span key={i} className="text-[#00376b]">{w}</span> : w,
      )}
    </>
  );
}

export default function Voorbeeld({ tekst, platforms, media }: { tekst: string; platforms: Platform[]; media: Media[] }) {
  const eerste = media[0];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {platforms.includes("instagram") && (
        <div className="overflow-hidden rounded-lg border border-stone-200 bg-white text-sm">
          <div className="flex items-center gap-2 px-3 py-2">
            <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] p-[2px]">
              <div className="h-full w-full rounded-full bg-white" />
            </div>
            <span className="font-semibold">jullie_account</span>
          </div>
          <div className="relative aspect-square bg-stone-100">
            {eerste ? (
              <MediaWeergave m={eerste} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-stone-400">Geen afbeelding</div>
            )}
            {media.length > 1 && (
              <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
                1/{media.length}
              </span>
            )}
          </div>
          <div className="px-3 py-2">
            <p className="whitespace-pre-wrap break-words">
              <span className="font-semibold">jullie_account</span>{" "}
              <TekstMetTags tekst={tekst.length > 125 ? tekst.slice(0, 125) : tekst} />
              {tekst.length > 125 && <span className="text-stone-400">… meer</span>}
            </p>
          </div>
        </div>
      )}
      {platforms.includes("facebook") && (
        <div className="overflow-hidden rounded-lg border border-stone-200 bg-white text-sm">
          <div className="flex items-center gap-2 px-3 py-2">
            <div className="h-8 w-8 rounded-full bg-[#1877F2]" />
            <div>
              <div className="font-semibold">Jullie pagina</div>
              <div className="text-xs text-stone-500">Zojuist · 🌐</div>
            </div>
          </div>
          <p className="whitespace-pre-wrap break-words px-3 pb-2">
            <TekstMetTags tekst={tekst || "…"} />
          </p>
          {media.length > 0 && (
            <div className={`grid gap-0.5 ${media.length > 1 ? "grid-cols-2" : ""}`}>
              {media.slice(0, 4).map((m) => (
                <MediaWeergave key={m.id} m={m} className="aspect-square w-full object-cover" />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
