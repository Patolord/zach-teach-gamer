"use client";

import { type ReactNode, useEffect, useRef } from "react";

const SWEEP_MS = 3000;
const START = "150% center";
const END = "-50% center";

type ShinyTextProps = {
  children: ReactNode;
  color?: string;
  /** Milliseconds to hold at the end of each sweep */
  holdMs?: number;
};

/**
 * Gradient "shine" sweeping back and forth across text.
 *
 * Runs on the Web Animations API instead of a JS-per-frame loop, so the
 * browser can throttle it when the tab is hidden. Honours
 * prefers-reduced-motion by rendering a static gradient.
 */
export default function ShinyText({
  children,
  color = "var(--color-accent)",
  holdMs = 1000,
}: ShinyTextProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (typeof el?.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const duration = SWEEP_MS + holdMs;
    const animation = el.animate(
      [
        { backgroundPosition: START, offset: 0 },
        { backgroundPosition: END, offset: SWEEP_MS / duration },
        { backgroundPosition: END, offset: 1 },
      ],
      {
        duration,
        iterations: Number.POSITIVE_INFINITY,
        direction: "alternate",
      },
    );
    return () => animation.cancel();
  }, [holdMs]);

  return (
    <span
      ref={ref}
      className="inline-block"
      style={{
        backgroundImage: `linear-gradient(30deg, ${color} 0%, ${color} 35%, var(--color-white) 50%, ${color} 65%, ${color} 100%)`,
        backgroundSize: "200% auto",
        backgroundPosition: START,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
    >
      {children}
    </span>
  );
}
