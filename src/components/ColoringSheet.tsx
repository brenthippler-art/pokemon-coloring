"use client";

import { useEffect, useState } from "react";
import { loadImage, makeLineArt } from "@/lib/lineArt";
import { printSheet } from "@/lib/printSheet";

type Status = "loading" | "ready" | "error";

type Props = {
  imageUrl: string;
  pokemonName: string;
  types: string[];
};

export default function ColoringSheet({ imageUrl, pokemonName, types }: Props) {
  const [status, setStatus] = useState<Status>("loading");
  const [lineArtUrl, setLineArtUrl] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [errorDetail, setErrorDetail] = useState<string>("");

  const src = imageUrl.replace(
    "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites",
    "/sprites",
  );

  useEffect(() => {
    let cancelled = false;

    loadImage(src)
      .then((img) => {
        if (cancelled) return;
        setLineArtUrl(makeLineArt(img));
        setStatus("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Line art failed:", error);
        const e = error as Error;
        setErrorDetail(
          e instanceof Error
            ? `${e.name}: ${e.message}\n${(e.stack ?? "").split("\n").slice(0, 3).join("\n")}`
            : `Non-Error thrown: ${String(error)}`,
        );
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [src, attempt]);

  function handleRetry() {
    setStatus("loading");
    setAttempt((current) => current + 1);
  }

  return (
    <div className="print:order-1 print:flex print:min-h-0 print:flex-1 print:flex-col">
      <div className="flex aspect-[8.5/11] w-full items-center justify-center rounded-3xl border-2 border-slate-200 bg-white p-6 print:aspect-auto print:min-h-0 print:flex-1 print:border-0 print:p-0">
        {status === "loading" && (
          <div role="status" className="text-center">
            <div
              aria-hidden="true"
              className="mx-auto h-16 w-16 animate-spin rounded-full border-8 border-slate-200 border-t-blue-600 motion-reduce:animate-none"
            />
            <p className="mt-4 text-xl font-semibold">
              Drawing your {pokemonName} coloring page…
            </p>
          </div>
        )}

        {status === "error" && (
          <div role="alert" className="text-center">
            <p className="text-xl font-semibold">
              Couldn't draw that one. Try again!
            </p>
            <pre className="mt-3 whitespace-pre-wrap break-words text-left text-xs text-red-700">
              {errorDetail}
              {"\n"}URL: {src}
              {"\n"}UA: {navigator.userAgent}
              {"\n"}OffscreenCanvas: {typeof OffscreenCanvas}
              {"\n"}createImageBitmap: {typeof createImageBitmap}
            </pre>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 rounded-full bg-brand-blue px-6 py-3 text-lg font-semibold text-white hover:bg-brand-navy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-yellow"
            >
              Try again
            </button>
          </div>
        )}

        {status === "ready" && lineArtUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- data URL from canvas, not optimizable
          <img
            src={lineArtUrl}
            alt={`Coloring page of ${pokemonName}`}
            className="max-h-full max-w-full object-contain"
          />
        )}
      </div>

      {status === "ready" && (
        <button
          type="button"
          onClick={() => {
            if (!lineArtUrl) return;
            printSheet({
              colorGuideUrl: new URL(src, window.location.origin).href,
              lineArtUrl,
              title: `${pokemonName} coloring page`,
              name: pokemonName,
              types,
            });
          }}
          className="mt-4 w-full rounded-full bg-brand-red px-6 py-4 text-2xl font-bold text-white shadow-md hover:bg-red-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-yellow print:hidden"
        >
          🖨️ Print my coloring page
        </button>
      )}
    </div>
  );
}
