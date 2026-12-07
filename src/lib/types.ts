export type Platform = "facebook" | "instagram";

export type Status =
  | "idee"
  | "concept"
  | "review"
  | "goedgekeurd"
  | "gepland"
  | "gepubliceerd";

export type Profiel = { id: string; naam: string; email: string };

export type Post = {
  id: string;
  titel: string;
  tekst: string;
  platforms: Platform[];
  status: Status;
  gepland_op: string | null;
  notities: string;
  auteur_id: string | null;
  verantwoordelijke_id: string | null;
  gepubliceerd_op: string | null;
  created_at: string;
  updated_at: string;
};

export type Media = {
  id: string;
  post_id: string;
  pad: string;
  bestandsnaam: string;
  type: string;
  volgorde: number;
  url?: string;
};

export type Reactie = {
  id: string;
  post_id: string;
  auteur_id: string | null;
  tekst: string;
  created_at: string;
};

export const STATUSSEN: { waarde: Status; label: string; kleur: string }[] = [
  { waarde: "idee", label: "Idee", kleur: "bg-slate-100 text-slate-700 border-slate-300" },
  { waarde: "concept", label: "Concept", kleur: "bg-amber-50 text-amber-800 border-amber-300" },
  { waarde: "review", label: "Ter review", kleur: "bg-purple-50 text-purple-800 border-purple-300" },
  { waarde: "goedgekeurd", label: "Goedgekeurd", kleur: "bg-sky-50 text-sky-800 border-sky-300" },
  { waarde: "gepland", label: "Klaar om te posten", kleur: "bg-blue-100 text-blue-900 border-blue-400" },
  { waarde: "gepubliceerd", label: "Gepubliceerd", kleur: "bg-emerald-50 text-emerald-800 border-emerald-300" },
];

export function statusInfo(s: Status) {
  return STATUSSEN.find((x) => x.waarde === s) ?? STATUSSEN[0];
}

export const PLATFORMS: { waarde: Platform; label: string; maxTekens: number; maxHashtags?: number }[] = [
  { waarde: "instagram", label: "Instagram", maxTekens: 2200, maxHashtags: 30 },
  { waarde: "facebook", label: "Facebook", maxTekens: 63206 },
];

export function telHashtags(tekst: string) {
  return (tekst.match(/(^|\s)#[\p{L}\p{N}_]+/gu) ?? []).length;
}

export const TIJDZONE = "Europe/Amsterdam";

export function formatDatumTijd(iso: string | null) {
  if (!iso) return "Geen datum";
  return new Intl.DateTimeFormat("nl-NL", {
    timeZone: TIJDZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatTijd(iso: string) {
  return new Intl.DateTimeFormat("nl-NL", {
    timeZone: TIJDZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

// ---- Tijdzone-hulpjes: alles wordt in Nederlandse tijd getoond en ingevoerd ----

function delenInZone(date: Date) {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIJDZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const g = (t: string) => Number(p.find((x) => x.type === t)!.value);
  return { j: g("year"), m: g("month"), d: g("day"), u: g("hour"), min: g("minute") };
}

function offsetMs(date: Date) {
  const x = delenInZone(date);
  return Date.UTC(x.j, x.m - 1, x.d, x.u, x.min) - Math.floor(date.getTime() / 60000) * 60000;
}

/** "2026-12-24" + "14:30" (Nederlandse tijd) -> ISO-string in UTC */
export function naarIso(datum: string, tijd: string) {
  const [j, m, d] = datum.split("-").map(Number);
  const [u, min] = (tijd || "12:00").split(":").map(Number);
  const gok = Date.UTC(j, m - 1, d, u, min);
  let res = gok - offsetMs(new Date(gok));
  res = gok - offsetMs(new Date(res));
  return new Date(res).toISOString();
}

/** ISO-string -> { datum: "2026-12-24", tijd: "14:30" } in Nederlandse tijd */
export function uitIso(iso: string) {
  const x = delenInZone(new Date(iso));
  const p = (n: number) => String(n).padStart(2, "0");
  return { datum: `${x.j}-${p(x.m)}-${p(x.d)}`, tijd: `${p(x.u)}:${p(x.min)}` };
}

/** Vandaag in Nederlandse tijd, als "YYYY-MM-DD" */
export function vandaag() {
  return uitIso(new Date().toISOString()).datum;
}

/** Rekenen met kalenderdagen ("YYYY-MM-DD"), los van tijdzones */
export function plusDagen(datum: string, n: number) {
  const [j, m, d] = datum.split("-").map(Number);
  const t = new Date(Date.UTC(j, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

export function weekdagMaandagIs0(datum: string) {
  const [j, m, d] = datum.split("-").map(Number);
  return (new Date(Date.UTC(j, m - 1, d)).getUTCDay() + 6) % 7;
}
