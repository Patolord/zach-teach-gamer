import {
  type Testimonial,
  type TestimonialTag,
  testimonials,
} from "@/data/testimonials";

export type { Testimonial, TestimonialTag };

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Up to `count` different testimonials that carry any of `tags`. */
export function pickRandomTestimonials(
  count: number,
  tags: readonly TestimonialTag[],
): Testimonial[] {
  const pool = testimonials.filter((item) =>
    tags.some((tag) => item.tags.includes(tag)),
  );
  return shuffle(pool).slice(0, count);
}
