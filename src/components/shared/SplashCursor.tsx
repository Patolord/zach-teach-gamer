"use client";

import { useEffect, useRef } from "react";
import { startFluidSimulation } from "@/lib/fluid-simulation";

/** Coloured smoke trailing the mouse. Purely decorative. */
export default function SplashCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // This loads late, so the preference may have changed since the parent checked.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (canvasRef.current) return startFluidSimulation(canvasRef.current);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 z-50 pointer-events-none w-screen h-screen block"
    />
  );
}
