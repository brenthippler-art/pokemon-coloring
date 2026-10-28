"use client";

import { useMemo, useState } from "react";
import type { FormCategory, PokemonEntry } from "@/lib/types";
import PokemonCard from "./PokemonCard";

type Filter = FormCategory | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "base", label: "Regular" },
  { value: "mega", label: "Mega" },
  { value: "gigantamax", label: "Gigantamax" },
  { value: "regional", label: "Regional" },
  { value: "other", label: "Other Forms" },
];

function normalize(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export default function PokemonPicker({ pokemon }: { pokemon: PokemonEntry[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const results = useMemo(() => {
    const q = normalize(query.trim());

    return pokemon.filter((p) => {
      if (filter !== "all" && p.category !== filter) return false;
      if (!q) return true;
      if (/^\d+$/.test(q)) return p.speciesId === Number(q);

      const searchable = normalize(`${p.name} ${p.formLabel ?? ""} ${p.slug}`);
      return searchable.includes(q);
    });
  }, [pokemon, query, filter]);

  return (
    <section className="mt-8">
      <label htmlFor="search" className="block text-lg font-semibold">
        Search
      </label>
      <input
        id="search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Try Pikachu or 25"
        autoComplete="off"
        className="mt-2 w-full rounded-2xl border-2 border-slate-300 bg-white px-5 py-4 text-xl focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-200"
      />

      <div role="group" aria-label="Filter by form" className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const isActive = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => setFilter(f.value)}
              className={`rounded-full px-5 py-2 text-lg font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-800 hover:bg-slate-200"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-slate-600" aria-live="polite">
        {results.length} Pokémon found
      </p>

      {results.length === 0 ? (
        <p className="mt-8 text-center text-xl">No Pokémon match that. Try another name!</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {results.map((p) => (
            <li key={p.id}>
              <PokemonCard pokemon={p} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}