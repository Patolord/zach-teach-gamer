"use client";

import { gsap } from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { SplitText } from "gsap/SplitText";
import { useEffect, useRef } from "react";

gsap.registerPlugin(SplitText, ScrambleTextPlugin);

const RADIUS = 50;

/** Text whose characters scramble as the pointer passes over them. */
export default function ScrambledText({ children }: { children: string }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const split = SplitText.create(root.querySelector("p"), {
      type: "chars",
      charsClass: "inline-block will-change-transform",
    });
    const chars = split.chars as HTMLElement[];
    for (const char of chars) char.dataset.content = char.innerHTML;

    const handleMove = (e: PointerEvent) => {
      for (const char of chars) {
        const { left, top, width, height } = char.getBoundingClientRect();
        const distance = Math.hypot(
          e.clientX - (left + width / 2),
          e.clientY - (top + height / 2),
        );
        if (distance >= RADIUS) continue;

        gsap.to(char, {
          overwrite: true,
          duration: 1.2 * (1 - distance / RADIUS),
          scrambleText: {
            text: char.dataset.content || "",
            chars: ".:",
            speed: 0.5,
          },
          ease: "none",
        });
      }
    };

    root.addEventListener("pointermove", handleMove);
    return () => {
      root.removeEventListener("pointermove", handleMove);
      split.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="max-w-[800px] font-mono text-[clamp(14px,4vw,32px)] text-white"
    >
      <p>{children}</p>
    </div>
  );
}
