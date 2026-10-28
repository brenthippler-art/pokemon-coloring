import data from "@/data/pokemon.json";
import type { PokemonEntry } from "./types";

export const allPokemon = data as PokemonEntry[];

export function getPokemonById(id: number): PokemonEntry | undefined {
  return allPokemon.find((p) => p.id === id);
}