"use client";

import { useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import {
  PLATFORMS,
  STATUSSEN,
  telHashtags,
  uitIso,
  type Media,
  type Platform,
  type Post,
  type Profiel,
} from "@/lib/types";
import Voorbeeld from "./Voorbeeld";

export default function PostFormulier({
  post,
  profielen,
  standaardDatum,
  media = [],
  actie,
}: {
  post?: Post;
  profielen: Profiel[];
  standaardDatum?: string;
  media?: Media[];
  actie: (form: FormData) => Promise<void>;
}) {
  const start = post?.gepland_op ? uitIso(post.gepland_op) : null;
  const [tekst, setTekst] = useState(post?.tekst ?? "");
  const [platforms, setPlatforms] = useState<Platform[]>(post?.platforms ?? ["instagram", "facebook"]);
  const [bezig, startTransition] = useTransition();
  const [opgeslagen, setOpgeslagen] = useState(false);
  const [fout, setFout] = useState<string | null>(null);

  const hashtags = telHashtags(tekst);

  function verstuur(form: FormData) {
    setFout(null);
    setOpgeslagen(false);
    startTransition(async () => {
      try {
        await actie(form);
        setOpgeslagen(true);
      } catch {
        setFout("Opslaan is niet gelukt. Probeer het opnieuw.");
      }
    });
  }

  return (
    <form action={post ? verstuur : actie} onChange={() => setOpgeslagen(false)} className="space-y-4">
      <div className="kaart space-y-4">
        <div>
          <label className="label" htmlFor="titel">Titel (intern)</label>
          <input id="titel" name="titel" className="invoer" required defaultValue={post?.titel}
            placeholder="Bijv. Kerstactie aankondiging" />
        </div>

        <div>
          <span className="label">Platforms</span>
          <div className="flex gap-3">
            {PLATFORMS.map((p) => (
              <label key={p.waarde} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="platforms" value={p.waarde}
                  checked={platforms.includes(p.waarde)}
                  onChange={(e) =>
                    setPlatforms((ps) => (e.target.checked ? [...ps, p.waarde] : ps.filter((x) => x !== p.waarde)))
                  } />
                {p.label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="tekst">Tekst</label>
          <textarea id="tekst" name="tekst" rows={8} className="invoer font-[inherit]" value={tekst}
            onChange={(e) => setTekst(e.target.value)} placeholder="Schrijf hier je bericht… #hashtags" />
          <div className="mt-1 flex flex-wrap gap-x-4 text-xs text-stone-500">
            {PLATFORMS.filter((p) => platforms.includes(p.waarde)).map((p) => {
              const teLang = tekst.length > p.maxTekens;
              const teVeelTags = p.maxHashtags !== undefined && hashtags > p.maxHashtags;
              return (
                <span key={p.waarde} className={teLang || teVeelTags ? "font-semibold text-red-600" : ""}>
                  {p.label}: {tekst.length.toLocaleString("nl-NL")}/{p.maxTekens.toLocaleString("nl-NL")} tekens
                  {p.maxHashtags !== undefined && ` · ${hashtags}/${p.maxHashtags} hashtags`}
                </span>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="datum">Datum</label>
            <input id="datum" name="datum" type="date" className="invoer"
              defaultValue={start?.datum ?? standaardDatum ?? ""} />
            <p className="mt-1 text-xs text-stone-500">Leeg laten = idee zonder datum.</p>
          </div>
          <div>
            <label className="label" htmlFor="tijd">Tijd</label>
            <input id="tijd" name="tijd" type="time" className="invoer" defaultValue={start?.tijd ?? "12:00"} />
          </div>
          <div>
            <label className="label" htmlFor="status">Status</label>
            <select id="status" name="status" className="invoer" defaultValue={post?.status ?? "idee"}>
              {STATUSSEN.map((s) => <option key={s.waarde} value={s.waarde}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="verantwoordelijke">Wie plaatst hem?</label>
            <select id="verantwoordelijke" name="verantwoordelijke_id" className="invoer"
              defaultValue={post?.verantwoordelijke_id ?? ""}>
              <option value="">Nog niemand</option>
              {profielen.map((p) => <option key={p.id} value={p.id}>{p.naam}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="notities">Interne notities</label>
          <textarea id="notities" name="notities" rows={2} className="invoer" defaultValue={post?.notities}
            placeholder="Bijv. link in bio aanpassen, collega taggen…" />
        </div>

        <div className="flex items-center gap-3">
          <OpslaanKnop bezig={bezig} label={post ? "Wijzigingen opslaan" : "Post aanmaken"} />
          {opgeslagen && <span className="text-sm text-emerald-700">Opgeslagen ✓</span>}
          {fout && <span className="text-sm text-red-600">{fout}</span>}
        </div>
      </div>

      {platforms.length > 0 && (
        <div className="kaart">
          <h2 className="mb-3 text-sm font-semibold">Voorbeeld</h2>
          <Voorbeeld tekst={tekst} platforms={platforms} media={media} />
          {platforms.includes("instagram") && media.length === 0 && (
            <p className="mt-2 text-xs text-amber-700">
              Let op: Instagram heeft minstens één afbeelding of video nodig.
              {!post && " Je kunt media toevoegen nadat je de post hebt aangemaakt."}
            </p>
          )}
        </div>
      )}
    </form>
  );
}

function OpslaanKnop({ bezig, label }: { bezig: boolean; label: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="knop-primair" disabled={bezig || pending}>
      {bezig || pending ? "Opslaan…" : label}
    </button>
  );
}
