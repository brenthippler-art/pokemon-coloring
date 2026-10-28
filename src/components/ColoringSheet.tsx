"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Status = "loading" | "ready" | "error";

type Props = {
  pokemonId: number;
  pokemonName: string;
};

export default function ColoringSheet({ pokemonId, pokemonName }: Props) {
  const [status, setStatus] = useState<Status>("loading");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const hasStarted = useRef(false);

  const generate = useCallback(async () => {
    try {
      const res = await fetch("/api/coloring-page", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pokemonId }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "Something went wrong. Try again!");
      }

      setImageUrl(data.url);
      setStatus("ready");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Something went wrong. Try again!"
      );
      setStatus("error");
    }
  }, [pokemonId]);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    generate();
  }, [generate]);

  function handleRetry() {
    setStatus("loading");
    setErrorMessage("");
    generate();
  }

  return (
    <div>
      <div className="flex aspect-[8.5/11] w-full items-center justify-center rounded-3xl border-2 border-slate-200 bg-white p-6 print:block print:aspect-auto print:rounded-none print:border-0 print:p-0">
        {status === "loading" && (
          <div role="status" className="text-center print:hidden">
            <div
              aria-hidden="true"
              className="mx-auto h-16 w-16 animate-spin rounded-full border-8 border-slate-200 border-t-blue-600 motion-reduce:animate-none"
            />
            <p className="mt-4 text-xl font-semibold">
              Drawing your {pokemonName} coloring page…
            </p>
            <p className="mt-1 text-slate-600">This can take about 20 seconds.</p>
          </div>
        )}

        {status === "error" && (
          <div role="alert" className="text-center print:hidden">
            <p className="text-xl font-semibold">{errorMessage}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 rounded-full bg-blue-600 px-6 py-3 text-lg font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
            >
              Try again
            </button>
          </div>
        )}

        {status === "ready" && imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- full-resolution image needed for printing
          <img
            src={imageUrl}
            alt={`Coloring page of ${pokemonName}`}
            className="max-h-full max-w-full object-contain print:mx-auto print:h-[9.5in] print:max-h-none print:w-[7.5in] print:max-w-none"
          />
        )}
      </div>

      {status === "ready" && (
        <button
          type="button"
          onClick={() => window.print()}
          className="mt-4 w-full rounded-full bg-green-600 px-6 py-4 text-2xl font-bold text-white hover:bg-green-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-300 print:hidden"
        >
          🖨️ Print my coloring page
        </button>
      )}
    </div>
  );
}