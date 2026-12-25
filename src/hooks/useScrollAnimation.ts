"use client";

import { useEffect } from "react";

/**
 * Hook to enable scroll-triggered CSS animations using Intersection Observer.
 *
 * Add `data-animate` to elements you want to animate on scroll.
 * Add `data-animate-stagger` for staggered children animations.
 *
 * Variants:
 * - `data-animate` or `data-animate="fade-up"` - fade in + slide up (default)
 * - `data-animate="fade"` - fade in only
 * - `data-animate="slide-left"` - slide from left
 * - `data-animate="slide-right"` - slide from right
 * - `data-animate="scale"` - scale up
 */
export function useScrollAnimation() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          // The animation plays once
          observer.unobserve(entry.target);
        }
      },
      {
        // No ratio threshold: a tall element (the stacked course cards on a
        // phone) may never have a large share of itself on screen at once.
        threshold: 0,
        rootMargin: "0px 0px -10% 0px",
      },
    );

    for (const el of document.querySelectorAll(
      "[data-animate], [data-animate-stagger]",
    )) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);
}
