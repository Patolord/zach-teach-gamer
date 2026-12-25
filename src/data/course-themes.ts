/**
 * Course accent colors aligned with dice assets in /public/dices/. Titles and
 * descriptions live in `messages/<locale>/courses.json` under `<id>`.
 */
export const homeCourseCards = [
  {
    id: "intro",
    color: "#38bdf8",
    diceImage: "/dices/dice-blue.webp",
    href: "/courses/intro-to-multiverse",
  },
  {
    id: "level1",
    color: "#a855f7",
    diceImage: "/dices/dice-purple.webp",
    href: "/courses/level-1-space-holder",
  },
  {
    id: "level2",
    color: "#4ade80",
    diceImage: "/dices/dice-green.webp",
    href: "/courses/level-2-world-builder",
  },
  {
    id: "level3",
    color: "#facc15",
    diceImage: "/dices/dice-yellow.webp",
    href: "/courses/level-3-planes-walker",
  },
] as const;
