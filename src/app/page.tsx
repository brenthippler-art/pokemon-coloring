import type { Metadata } from "next";
import PokemonPicker from "@/components/PokemonPicker";
import { allPokemon } from "@/lib/pokemon";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: "en",
};

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <h1 className="site-title text-center">Layne's Pokémon Coloring Pages</h1>
      <p className="mt-2 text-center text-lg text-slate-600">Pick a Pokémon to color!</p>
      <PokemonPicker pokemon={allPokemon} />
    </main>
  );
}
