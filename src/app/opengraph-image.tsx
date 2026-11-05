import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME}: pick a Pokémon and print a coloring page`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TAGLINE = "Pick a Pokémon. Print it. Color it!";

const ARTWORK =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png";

async function loadLuckiestGuy(text: string) {
  const url = `https://fonts.googleapis.com/css2?family=Luckiest+Guy&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(url)).text();
  const match = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
  if (!match) throw new Error("Could not load Luckiest Guy font");
  return (await fetch(match[1])).arrayBuffer();
}

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: "0 80px",
          backgroundColor: "#dfe5ff",
          backgroundImage:
            "radial-gradient(circle at 50% -10%, rgba(255, 204, 0, 0.55), transparent 45%), linear-gradient(180deg, #9fb0f5 0%, #dfe5ff 55%, #ffffff 100%)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div
            style={{
              fontFamily: "Luckiest Guy",
              fontSize: 104,
              lineHeight: 1.1,
              color: "#ffffff",
              WebkitTextStroke: "8px #3b4cca",
              textShadow: "6px 6px 0 #2a3a8a",
            }}
          >
            {SITE_NAME}
          </div>
          <div style={{ marginTop: 28, fontSize: 34, color: "#2a3a8a" }}>{TAGLINE}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by ImageResponse */}
        <img src={ARTWORK} width={420} height={420} alt="" />
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Luckiest Guy", data: await loadLuckiestGuy(SITE_NAME + TAGLINE), style: "normal" }],
    }
  );
}
