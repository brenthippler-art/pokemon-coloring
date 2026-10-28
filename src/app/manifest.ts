import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pokémon Coloring Pages",
    short_name: "Coloring",
    description: "Pick a Pokémon and print a coloring page.",
    start_url: "/",
    display: "standalone",
    background_color: "#dfe5ff",
    theme_color: "#3b4cca",
    icons: [
      { src: "/pwa-icon?size=192", sizes: "192x192", type: "image/png" },
      { src: "/pwa-icon?size=512", sizes: "512x512", type: "image/png" },
      { src: "/pwa-icon?size=512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}