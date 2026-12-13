"use client";
import { useEffect } from "react";

export default function DebugConsole() {
  useEffect(() => {
    if (!window.location.search.includes("debug=1")) return;
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/eruda";
    s.onload = () => (window as any).eruda.init();
    document.body.appendChild(s);
  }, []);
  return null;
}