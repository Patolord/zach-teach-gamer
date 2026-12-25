export const locales = ["en-CA", "pt-BR"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en-CA";

export const timeZones: Record<Locale, string> = {
  "en-CA": "America/Toronto",
  "pt-BR": "America/Sao_Paulo",
};
