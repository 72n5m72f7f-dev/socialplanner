import Link from "next/link";
import PostFormulier from "@/components/PostFormulier";
import { haalProfielen } from "@/lib/data";
import { maakPost } from "../../acties";

export default async function NieuwePost({ searchParams }: { searchParams: Promise<{ datum?: string }> }) {
  const { datum } = await searchParams;
  const profielen = await haalProfielen();
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/" className="text-sm text-stone-500 hover:underline">← Terug naar kalender</Link>
      <h1 className="mb-4 mt-1 text-xl font-bold">Nieuwe post</h1>
      <PostFormulier profielen={profielen} standaardDatum={datum} actie={maakPost} />
    </div>
  );
}
