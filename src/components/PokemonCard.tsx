import Image from "next/image";
import Link from "next/link";
import type { PokemonEntry } from "@/lib/types";
import TypeBadges from "./TypeBadges";

type Props = {
  pokemon: PokemonEntry;
  eager?: boolean;
};

export default function PokemonCard({ pokemon, eager = false }: Props) {
  return (
    <Link
      href={`/pokemon/${pokemon.id}`}
      className="flex h-full flex-col items-center rounded-3xl border-2 border-white bg-white p-4 text-center text-slate-900 shadow-sm transition hover:-translate-y-1 hover:border-brand-yellow hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-yellow"
    >
      <Image
        src={pokemon.imageUrl}
        alt=""
        width={160}
        height={160}
        sizes="160px"
        loading={eager ? "eager" : "lazy"}
        className="h-32 w-32 object-contain sm:h-40 sm:w-40"
      />
      <span className="mt-2 text-sm text-slate-500">
        #{String(pokemon.speciesId).padStart(4, "0")}
      </span>
      <span className="text-lg font-bold leading-tight">{pokemon.name}</span>
      {pokemon.formLabel && (
        <span className="text-sm font-medium text-brand-blue">{pokemon.formLabel}</span>
      )}
      <TypeBadges types={pokemon.types} size="sm" className="mt-auto justify-center pt-2" />
    </Link>
  );
}