import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ColoringSheet from "@/components/ColoringSheet";
import { fullName } from "@/lib/format";
import { getPokemonById } from "@/lib/pokemon";
import TypeBadges from "@/components/TypeBadges";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pokemon = getPokemonById(Number(id));
  return {
    title: pokemon ? `${fullName(pokemon)} Coloring Page` : "Pokémon not found",
  };
}

export default async function PokemonPage({ params }: Props) {
  const { id } = await params;
  const pokemon = getPokemonById(Number(id));

  if (!pokemon) notFound();

  const name = fullName(pokemon);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 print:max-w-none print:p-0">
      <Link
        href="/"
        className="inline-block rounded-full bg-white px-5 py-2 text-lg font-semibold text-brand-navy shadow-sm hover:bg-brand-yellow/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-yellow print:hidden"
      >
        ← Pick another Pokémon
      </Link>

      <h1 className="mt-4 text-3xl font-extrabold print:hidden">{name}</h1>
      <div className="mt-3">
        <TypeBadges types={pokemon.types} />
      </div>

      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_2fr] print:mt-0 print:block">
        <aside className="print:mb-[0.25in]">
          <h2 className="text-lg font-semibold print:hidden">Color guide</h2>
          <Image
            src={pokemon.imageUrl}
            alt={`${name} in full color`}
            width={300}
            height={300}
            sizes="(min-width: 768px) 300px, 100vw"
            className="mt-2 w-full rounded-3xl border-2 border-slate-200 bg-white p-4 print:mx-auto print:mt-0 print:block print:w-[2.5in] print:rounded-none print:border-0 print:p-0"
          />
        </aside>

        <ColoringSheet imageUrl={pokemon.imageUrl} pokemonName={name} types={pokemon.types} />
      </div>
    </main>
  );
}
