import { NextResponse } from "next/server";
import { BlobNotFoundError, head, put } from "@vercel/blob";
import { getPokemonById } from "@/lib/pokemon";
import { generateColoringPage } from "@/lib/gemini";

export const maxDuration = 60;

export async function POST(request: Request) {
  let id: number;

  try {
    const body = await request.json();
    id = Number(body.id);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const pokemon = getPokemonById(id);
  if (!pokemon) {
    return NextResponse.json({ error: "Pokémon not found" }, { status: 404 });
  }

  const pathname = `coloring-pages/${pokemon.id}.png`;

  try {
    const existing = await head(pathname);
    return NextResponse.json({ url: existing.url, cached: true });
  } catch (error) {
    if (!(error instanceof BlobNotFoundError)) throw error;
  }

  try {
    const image = await generateColoringPage(pokemon.imageUrl);

    const blob = await put(pathname, image, {
      access: "public",
      contentType: "image/png",
      addRandomSuffix: false,
      allowOverwrite: true,
    });

    return NextResponse.json({ url: blob.url, cached: false });
  } catch (error) {
    console.error(`Coloring page failed for ${pokemon.slug}:`, error);
    return NextResponse.json(
      { error: "Couldn't make that coloring page. Try again!" },
      { status: 502 }
    );
  }
}