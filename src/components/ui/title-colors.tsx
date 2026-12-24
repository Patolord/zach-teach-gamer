import type { ReactNode } from "react";

/** `t.rich` tags for two-tone page titles. */
export const titleColors = {
  light: (chunks: ReactNode) => <span className="text-lighter">{chunks}</span>,
  accent: (chunks: ReactNode) => <span className="text-accent">{chunks}</span>,
};
