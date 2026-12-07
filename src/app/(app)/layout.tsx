import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { uitloggen } from "./acties";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profiel } = user
    ? await supabase.from("profiles").select("naam").eq("id", user.id).single()
    : { data: null };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/" className="font-bold">Socialplanner</Link>
          <nav className="flex gap-4 text-sm">
            <Link href="/" className="hover:underline">Kalender</Link>
            <Link href="/lijst" className="hover:underline">Lijst</Link>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <Link href="/posts/nieuw" className="knop-primair">+ Nieuwe post</Link>
            <span className="hidden text-stone-500 sm:inline">{profiel?.naam}</span>
            <form action={uitloggen}>
              <button className="text-stone-500 hover:underline">Uitloggen</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4">{children}</main>
    </div>
  );
}
