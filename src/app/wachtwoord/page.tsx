"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Hier komen teamleden terecht via de uitnodigings- of wachtwoord-herstelmail.
export default function WachtwoordPagina() {
  const router = useRouter();
  const [naam, setNaam] = useState("");
  const [wachtwoord, setWachtwoord] = useState("");
  const [fout, setFout] = useState<string | null>(null);
  const [klaar, setKlaar] = useState(false);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const access_token = hash.get("access_token");
      const refresh_token = hash.get("refresh_token");
      if (access_token && refresh_token) {
        const { error } = await supabase.auth.setSession({ access_token, refresh_token });
        if (error) setFout("Deze link is verlopen of al gebruikt. Vraag een nieuwe aan.");
        window.history.replaceState(null, "", "/wachtwoord");
      } else if (hash.get("error_description")) {
        setFout(hash.get("error_description"));
      }
      // Bij ?code=... wisselt de Supabase-client de code zelf in voor een sessie.
      const { data } = await supabase.auth.getUser();
      if (!data.user && !access_token) setFout((f) => f ?? "Je bent niet ingelogd. Gebruik de link uit je e-mail.");
      setKlaar(true);
    })();
  }, []);

  async function opslaan(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { data, error } = await supabase.auth.updateUser({ password: wachtwoord });
    if (error) return setFout(error.message);
    if (naam.trim() && data.user) {
      await supabase.from("profiles").update({ naam: naam.trim() }).eq("id", data.user.id);
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={opslaan} className="kaart w-full max-w-sm space-y-4 p-6 shadow-sm">
        <div>
          <h1 className="text-xl font-bold">Welkom!</h1>
          <p className="text-sm text-stone-500">Stel je naam en wachtwoord in.</p>
        </div>
        <div>
          <label className="label" htmlFor="naam">Je naam (optioneel)</label>
          <input id="naam" className="invoer" value={naam} onChange={(e) => setNaam(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="ww">Nieuw wachtwoord</label>
          <input id="ww" type="password" minLength={8} required className="invoer" value={wachtwoord}
            onChange={(e) => setWachtwoord(e.target.value)} autoComplete="new-password" />
        </div>
        {fout && <p className="text-sm text-red-600">{fout}</p>}
        <button className="knop-primair w-full" disabled={!klaar}>Opslaan</button>
      </form>
    </main>
  );
}
