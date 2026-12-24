"use client";

import { useEffect, useState } from "react";
import {
  pickRandomTestimonials,
  type Testimonial,
  type TestimonialTag,
} from "@/lib/testimonials";

/** Picks on mount, so the random choice never causes a hydration mismatch. */
export function useRandomTestimonials(
  count: number,
  tags: readonly TestimonialTag[],
) {
  const [items, setItems] = useState<Testimonial[]>([]);
  // Callers pass tags inline, so depend on their content, not the array identity.
  const key = tags.join("|");

  useEffect(() => {
    setItems(pickRandomTestimonials(count, key.split("|") as TestimonialTag[]));
  }, [count, key]);

  return items;
}
