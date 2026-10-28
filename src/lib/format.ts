import type { PokemonEntry } from "./types";

export function fullName(pokemon: PokemonEntry): string {
  return pokemon.formLabel ? `${pokemon.name} (${pokemon.formLabel})` : pokemon.name;
}