import { writeFile } from "node:fs/promises";
import type { FormCategory, PokemonEntry } from "../src/lib/types";

const API = "https://pokeapi.co/api/v2";
const CONCURRENCY = 10;

interface NamedResource {
  name: string;
  url: string;
}

interface SpeciesListResponse {
  results: NamedResource[];
}

interface SpeciesResponse {
  id: number;
  name: string;
  generation: NamedResource;
  names: { name: string; language: NamedResource }[];
  varieties: { is_default: boolean; pokemon: NamedResource }[];
}

interface PokemonResponse {
  id: number;
  name: string;
  types: { slot: number; type: NamedResource }[];
  sprites: {
    other: {
      "official-artwork": { front_default: string | null };
    };
  };
}

async function getJson<T>(url: string, attempt = 1): Promise<T> {
  const res = await fetch(url);

  if (!res.ok) {
    if (attempt < 3) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
      return getJson<T>(url, attempt + 1);
    }
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }

  return res.json() as Promise<T>;
}

async function mapWithLimit<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;

  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  }

  await Promise.all(Array.from({ length: limit }, () => worker()));
  return results;
}

const REGIONS: Record<string, string> = {
  alola: "Alolan",
  galar: "Galarian",
  hisui: "Hisuian",
  paldea: "Paldean",
};

const ROMAN: Record<string, number> = {
  i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10,
};

function getFormSuffix(slug: string, speciesName: string): string {
  const prefix = `${speciesName}-`;
  return slug.startsWith(prefix) ? slug.slice(prefix.length) : "";
}

function categorize(suffix: string, isDefault: boolean): FormCategory {
  if (isDefault) return "base";

  const parts = suffix.split("-");
  if (parts.includes("mega")) return "mega";
  if (parts.includes("gmax")) return "gigantamax";
  if (parts.some((part) => Object.keys(REGIONS).includes(part))) return "regional";
  return "other";
}

function makeFormLabel(suffix: string): string {
  return suffix
    .split("-")
    .map((part) => {
      if (part === "gmax") return "Gigantamax";
      return REGIONS[part] ?? part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(" ");
}

async function main() {
  console.log("Fetching species list...");
  const list = await getJson<SpeciesListResponse>(`${API}/pokemon-species?limit=2000`);
  console.log(`Found ${list.results.length} species. Fetching species details...`);

  const allSpecies = await mapWithLimit(list.results, CONCURRENCY, (s) =>
    getJson<SpeciesResponse>(s.url)
  );

  const jobs = allSpecies.flatMap((species) =>
    species.varieties.map((variety) => ({ species, variety }))
  );
  console.log(`Fetching ${jobs.length} Pokémon and forms...`);

  let done = 0;
  const results = await mapWithLimit(jobs, CONCURRENCY, async ({ species, variety }) => {
    const pokemon = await getJson<PokemonResponse>(variety.pokemon.url);

    done++;
    if (done % 100 === 0) console.log(`  ${done}/${jobs.length}`);

    const imageUrl = pokemon.sprites.other["official-artwork"].front_default;
    if (!imageUrl) return null;

    const suffix = getFormSuffix(pokemon.name, species.name);
    const englishName =
      species.names.find((n) => n.language.name === "en")?.name ?? species.name;
    const generationKey = species.generation.name.replace("generation-", "");

    const entry: PokemonEntry = {
      id: pokemon.id,
      speciesId: species.id,
      slug: pokemon.name,
      name: englishName,
      formLabel: variety.is_default || !suffix ? null : makeFormLabel(suffix),
      category: categorize(suffix, variety.is_default),
      generation: ROMAN[generationKey] ?? 0,
      types: [...pokemon.types]
        .sort((a, b) => a.slot - b.slot)
        .map((t) => t.type.name),
      imageUrl,
    };

    return entry;
  });

  const pokemonList = results
    .filter((entry): entry is PokemonEntry => entry !== null)
    .sort((a, b) => a.speciesId - b.speciesId || a.id - b.id);

  await writeFile("src/data/pokemon.json", JSON.stringify(pokemonList, null, 2));

  const skipped = jobs.length - pokemonList.length;
  console.log(`Saved ${pokemonList.length} entries to src/data/pokemon.json (${skipped} skipped, no artwork).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});