"use client";

import { useMemo, useState } from "react";
import type { FormCategory, PokemonEntry } from "@/lib/types";
import PokemonCard from "./PokemonCard";
import { useRouter } from "next/navigation";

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
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function PokemonPicker({
  pokemon,
}: {
  pokemon: PokemonEntry[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const router = useRouter();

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

  function handleSurprise() {
    if (results.length === 0) return;
    const pick = results[Math.floor(Math.random() * results.length)];
    router.push(`/pokemon/${pick.id}`);
  }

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
        className="mt-2 w-full rounded-2xl border-2 border-brand-blue/40 bg-white px-5 py-4 text-xl focus:border-brand-blue focus:outline-none focus:ring-4 focus:ring-brand-yellow"
      />

      <div
        role="group"
        aria-label="Filter by form"
        className="mt-4 flex flex-wrap gap-2"
      >
        {FILTERS.map((f) => {
          const isActive = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => setFilter(f.value)}
              className={`rounded-full px-5 py-2 text-lg font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-yellow ${
                isActive
                  ? "bg-brand-blue text-white shadow-md"
                  : "bg-white text-brand-navy shadow-sm hover:bg-brand-yellow/30"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleSurprise}
        disabled={results.length === 0}
        className="mt-4 rounded-full bg-brand-yellow px-6 py-3 text-xl font-bold text-brand-navy shadow-md transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
      >
        <span aria-hidden="true">🎲 </span>Surprise me!
      </button>

      <p className="mt-4 text-slate-600" aria-live="polite">
        {results.length} Pokémon found
      </p>

      {results.length === 0 ? (
        <p className="mt-8 text-center text-xl">
          No Pokémon match that. Try another name!
        </p>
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
