"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { MEDIA } from "@/lib/media";

const lerp = (from: number, to: number, amount: number) =>
  (1 - amount) * from + amount * to;

/** Softens movement past 50px so the cover never drifts far from its slot. */
const softClamp = (value: number) => {
  const limit = 50;
  if (Math.abs(value) <= limit) return value;
  const edge = Math.sign(value) * limit;
  return edge + (value - edge) * 0.2;
};

/** Handbook cover that tilts and ripples after the mouse. */
export default function ShopSectionCard() {
  const t = useTranslations("home.handbook");
  const cardRef = useRef<HTMLDivElement>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    // The effect only reacts to a mouse, so skip the per-frame loop entirely
    // on touch devices and for people who prefer reduced motion.
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!card || !canHover.matches || reducedMotion.matches) return;

    let cursor = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    let lastCursor = cursor;
    let x = 0;
    let y = 0;
    let rotation = 0;
    let ripple = 0;
    let frameId: number | null = null;
    let isVisible = true;

    const handleMouseMove = (e: MouseEvent) => {
      cursor = { x: e.clientX, y: e.clientY };
    };

    const render = () => {
      frameId = null;
      if (!isVisible) return;

      // -1 at the left/top edge of the window, 1 at the right/bottom edge
      const offsetX = (cursor.x / window.innerWidth) * 2 - 1;
      const offsetY = (cursor.y / window.innerHeight) * 2 - 1;
      x = softClamp(lerp(x, offsetX * 120, 0.1));
      y = softClamp(lerp(y, offsetY * 120, 0.1));
      rotation = lerp(rotation, offsetX * 10, 0.1);
      card.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`;

      const travelled = Math.hypot(
        cursor.x - lastCursor.x,
        cursor.y - lastCursor.y,
      );
      ripple = lerp(ripple, travelled * 2, 0.06);
      displacementRef.current?.setAttribute("scale", String(ripple));
      lastCursor = cursor;

      frameId = requestAnimationFrame(render);
    };

    // Only animate while the card is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible && frameId === null) {
        frameId = requestAnimationFrame(render);
      }
    });
    observer.observe(card);
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      observer.disconnect();
      if (frameId !== null) cancelAnimationFrame(frameId);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <div ref={cardRef} className="relative w-[300px] h-[400px]">
      <svg
        viewBox="-60 -75 720 900"
        preserveAspectRatio="xMidYMid slice"
        className="relative w-full h-full block [will-change:transform]"
        aria-label={t("cardLabel")}
        role="img"
      >
        <filter id="imgFilter">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.015"
            numOctaves="5"
            seed="4"
            stitchTiles="stitch"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            result="turbulence"
          />
          <feDisplacementMap
            ref={displacementRef}
            in="SourceGraphic"
            in2="turbulence"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="B"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
          />
        </filter>
        <image
          href={MEDIA.assets.bookCover}
          width="600"
          height="750"
          filter="url(#imgFilter)"
          preserveAspectRatio="xMidYMid slice"
        />
      </svg>
    </div>
  );
}
