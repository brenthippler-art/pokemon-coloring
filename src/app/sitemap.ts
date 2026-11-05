import type { MetadataRoute } from "next";
import { allPokemon } from "@/lib/pokemon";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    ...allPokemon.map((p) => ({ url: `${SITE_URL}/pokemon/${p.id}` })),
  ];
}
