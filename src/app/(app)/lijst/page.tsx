import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { haalProfielen } from "@/lib/data";
import { STATUSSEN, formatDatumTijd, statusInfo, type Post } from "@/lib/types";
import PlatformIcoon from "@/components/PlatformIcoon";

type Zoek = Promise<{ status?: string; platform?: string; wie?: string; verleden?: string }>;

export default async function LijstPagina({ searchParams }: { searchParams: Zoek }) {
  const f = await searchParams;
  const supabase = await createClient();
  let q = supabase.from("posts").select("*").order("gepland_op", { ascending: true, nullsFirst: false });
  if (f.status) q = q.eq("status", f.status);
  if (f.platform) q = q.contains("platforms", [f.platform]);
  if (f.wie) q = q.eq("verantwoordelijke_id", f.wie);
  if (!f.verleden) q = q.or(`gepland_op.gte.${new Date(Date.now() - 864e5).toISOString()},gepland_op.is.null`);
  const [{ data }, profielen] = await Promise.all([q, haalProfielen()]);
  const posts = (data ?? []) as Post[];
  const naamVan = (id: string | null) => profielen.find((p) => p.id === id)?.naam;

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">Alle posts</h1>
      <form className="mb-4 flex flex-wrap items-end gap-3 text-sm">
        <select name="status" defaultValue={f.status ?? ""} className="invoer w-auto">
          <option value="">Alle statussen</option>
          {STATUSSEN.map((s) => <option key={s.waarde} value={s.waarde}>{s.label}</option>)}
        </select>
        <select name="platform" defaultValue={f.platform ?? ""} className="invoer w-auto">
          <option value="">Alle platforms</option>
          <option value="instagram">Instagram</option>
          <option value="facebook">Facebook</option>
        </select>
        <select name="wie" defaultValue={f.wie ?? ""} className="invoer w-auto">
          <option value="">Iedereen</option>
          {profielen.map((p) => <option key={p.id} value={p.id}>{p.naam}</option>)}
        </select>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="verleden" value="1" defaultChecked={!!f.verleden} /> Ook oude posts
        </label>
        <button className="knop">Filter</button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-3 py-2">Wanneer</th>
              <th className="px-3 py-2">Titel</th>
              <th className="px-3 py-2">Platforms</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Wie plaatst</th>
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 && (
              <tr><td colSpan={5} className="px-3 py-6 text-center text-stone-400">Geen posts gevonden.</td></tr>
            )}
            {posts.map((p) => {
              const s = statusInfo(p.status);
              return (
                <tr key={p.id} className="border-b border-stone-100 last:border-0 hover:bg-stone-50">
                  <td className="whitespace-nowrap px-3 py-2 text-stone-600">{formatDatumTijd(p.gepland_op)}</td>
                  <td className="px-3 py-2">
                    <Link href={`/posts/${p.id}`} className="font-medium hover:underline">{p.titel}</Link>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">{p.platforms.map((pl) => <PlatformIcoon key={pl} platform={pl} groot />)}</div>
                  </td>
                  <td className="px-3 py-2">
                    <span className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-xs ${s.kleur}`}>{s.label}</span>
                  </td>
                  <td className="px-3 py-2 text-stone-600">{naamVan(p.verantwoordelijke_id) ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
