import { plaatsReactie, verwijderReactie } from "@/app/(app)/acties";
import { formatDatumTijd, type Reactie } from "@/lib/types";

export default function Reacties({
  postId,
  reacties,
  naamVan,
  mijnId,
}: {
  postId: string;
  reacties: Reactie[];
  naamVan: Record<string, string>;
  mijnId: string;
}) {
  return (
    <div className="kaart">
      <h2 className="mb-3 text-sm font-semibold">Feedback ({reacties.length})</h2>
      <div className="mb-3 space-y-3">
        {reacties.length === 0 && <p className="text-sm text-stone-400">Nog geen reacties.</p>}
        {reacties.map((r) => (
          <div key={r.id} className="text-sm">
            <div className="flex items-baseline gap-2">
              <span className="font-semibold">{(r.auteur_id && naamVan[r.auteur_id]) || "Onbekend"}</span>
              <span className="text-xs text-stone-400">{formatDatumTijd(r.created_at)}</span>
              {r.auteur_id === mijnId && (
                <form action={verwijderReactie.bind(null, postId, r.id)} className="ml-auto">
                  <button className="text-xs text-stone-400 hover:text-red-600">verwijder</button>
                </form>
              )}
            </div>
            <p className="whitespace-pre-wrap text-stone-700">{r.tekst}</p>
          </div>
        ))}
      </div>
      <form action={plaatsReactie.bind(null, postId)} className="space-y-2">
        <textarea name="tekst" rows={2} required className="invoer" placeholder="Schrijf feedback…" />
        <button className="knop">Plaatsen</button>
      </form>
    </div>
  );
}
