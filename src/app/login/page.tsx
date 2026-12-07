"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPagina() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [wachtwoord, setWachtwoord] = useState("");
  const [fout, setFout] = useState<string | null>(null);
  const [melding, setMelding] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);

  // Uitnodigingslink of herstel-link? Stuur door naar de pagina om een wachtwoord in te stellen.
  useEffect(() => {
    const { hash, search } = window.location;
    if (hash.includes("access_token") || new URLSearchParams(search).has("code")) {
      window.location.replace(`/wachtwoord${search}${hash}`);
    }
  }, []);

  async function inloggen(e: React.FormEvent) {
    e.preventDefault();
    setBezig(true);
    setFout(null);
    const { error } = await createClient().auth.signInWithPassword({ email, password: wachtwoord });
    setBezig(false);
    if (error) return setFout("Inloggen mislukt. Controleer je e-mailadres en wachtwoord.");
    router.replace("/");
    router.refresh();
  }

  async function vergeten() {
    if (!email) return setFout("Vul eerst je e-mailadres in.");
    setFout(null);
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/wachtwoord`,
    });
    if (error) return setFout(error.message);
    setMelding("Check je mail voor een link om een nieuw wachtwoord in te stellen.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={inloggen} className="kaart w-full max-w-sm space-y-4 p-6 shadow-sm">
        <div>
          <h1 className="text-xl font-bold">Socialplanner</h1>
          <p className="text-sm text-stone-500">Log in met je teamaccount.</p>
        </div>
        <div>
          <label className="label" htmlFor="email">E-mailadres</label>
          <input id="email" type="email" required className="invoer" value={email}
            onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="ww">Wachtwoord</label>
          <input id="ww" type="password" required className="invoer" value={wachtwoord}
            onChange={(e) => setWachtwoord(e.target.value)} autoComplete="current-password" />
        </div>
        {fout && <p className="text-sm text-red-600">{fout}</p>}
        {melding && <p className="text-sm text-emerald-700">{melding}</p>}
        <button className="knop-primair w-full" disabled={bezig}>
          {bezig ? "Bezig…" : "Inloggen"}
        </button>
        <button type="button" onClick={vergeten} className="w-full text-center text-xs text-stone-500 underline">
          Wachtwoord vergeten?
        </button>
      </form>
    </main>
  );
}
