import PokemonPicker from "@/components/PokemonPicker";
import { allPokemon } from "@/lib/pokemon";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="site-title text-center">Layne's Pokémon Coloring Pages</h1>
      <p className="mt-2 text-center text-lg text-slate-600">Pick a Pokémon to color!</p>
      <PokemonPicker pokemon={allPokemon} />
    </main>
  );
}