import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ColoringSheet from "@/components/ColoringSheet";
import { fullName } from "@/lib/format";
import { allPokemon, getPokemonById } from "@/lib/pokemon";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { typeLabel } from "@/lib/typeColors";
import TypeBadges from "@/components/TypeBadges";

type Props = {
  params: Promise<{ id: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return allPokemon.map((p) => ({ id: String(p.id) }));
}

function describe(name: string, types: string[]): string {
  const typeText = types.map(typeLabel).join("/");
  return `Free printable ${name} coloring page (${typeText} type). Print it with a full-color guide and the name in outlined letters to color in.`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pokemon = getPokemonById(Number(id));
  if (!pokemon) return { title: "Pokémon not found", robots: { index: false } };

  const name = fullName(pokemon);
  const title = `${name} Coloring Page`;
  const description = describe(name, pokemon.types);
  const url = `/pokemon/${pokemon.id}`;
  const image = { url: pokemon.imageUrl, width: 475, height: 475, alt: `${name} official artwork` };

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url,
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [image.url],
    },
  };
}

export default async function PokemonPage({ params }: Props) {
  const { id } = await params;
  const pokemon = getPokemonById(Number(id));

  if (!pokemon) notFound();

  const name = fullName(pokemon);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: `${name} Coloring Page`,
        item: `${SITE_URL}/pokemon/${pokemon.id}`,
      },
    ],
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Link
        href="/"
        className="inline-block rounded-full bg-white px-5 py-2 text-lg font-semibold text-brand-navy shadow-sm hover:bg-brand-yellow/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-yellow"
      >
        ← Pick another Pokémon
      </Link>

      <h1 className="mt-4 text-3xl font-extrabold">{name}</h1>
      <div className="mt-3">
        <TypeBadges types={pokemon.types} />
      </div>

      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_2fr]">
        <aside>
          <h2 className="text-lg font-semibold">Color guide</h2>
          <Image
            src={pokemon.imageUrl}
            alt={`${name} in full color`}
            width={300}
            height={300}
            sizes="(min-width: 768px) 300px, 100vw"
            className="mt-2 w-full rounded-3xl border-2 border-slate-200 bg-white p-4"
          />
        </aside>

        <ColoringSheet imageUrl={pokemon.imageUrl} pokemonName={name} types={pokemon.types} />
      </div>
    </main>
  );
}
