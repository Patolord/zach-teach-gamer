import type { Locale } from "@/i18n/config";

export const shopProductTypes = [
  "handbook",
  "screen_landscape",
  "screen_portrait",
  "level1_workshop",
] as const;

export type ShopProductType = (typeof shopProductTypes)[number];

/**
 * Prices shown on the site. Stripe charges whatever its Price objects say, so
 * change both together.
 */
export const displayPrices = {
  handbook: { amount: "29.99", currency: "CAD" },
  handbookPrint: { amount: "36.99", currency: "USD" },
  screen_landscape: { amount: "9", currency: "CAD" },
  screen_portrait: { amount: "9", currency: "CAD" },
  level1_workshop: { amount: "450", currency: "USD" },
} as const;

export function formatDisplayPrice(product: keyof typeof displayPrices) {
  const { amount, currency } = displayPrices[product];
  return `$${amount} ${currency}`;
}

export function isShopProductType(
  value: string | null | undefined,
): value is ShopProductType {
  return shopProductTypes.some((productType) => productType === value);
}

export function checkoutHref(productType: ShopProductType, locale: Locale) {
  const params = new URLSearchParams({ locale, productType });
  return `/api/checkout?${params.toString()}`;
}

export function printEditionUrl(locale: Locale) {
  const language = locale === "pt-BR" ? "pt" : "en";
  return `https://www.drivethrurpg.com/${language}/product/354223/teacher-gamer-handbook`;
}
