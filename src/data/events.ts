/**
 * When dated offers stop being promoted and sold. For a new run, move the date
 * here and update the dates in messages/<locale>/.
 */
const eventEnds = {
  /** Level 1 course at Hero Workshop, last day August 16, 2026 (Los Angeles). */
  level1Workshop: "2026-08-17T00:00:00-07:00",
  /** Teacher-Gamer Tour 2026, June to September. */
  tour2026: "2026-10-01T00:00:00-07:00",
} as const;

export function hasEventEnded(event: keyof typeof eventEnds) {
  return Date.now() >= Date.parse(eventEnds[event]);
}
