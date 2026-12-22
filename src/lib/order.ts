import type Stripe from "stripe";
import {
  type DownloadableProductType,
  downloadableProductTypes,
} from "@/lib/handbook-download";

/** Which download each optional checkout item is, by Stripe price ID. */
type ExtrasByPrice = Partial<Record<string, DownloadableProductType>>;

/**
 * The extras offered are saved on the order itself, so old orders still
 * resolve after the configured price IDs change.
 */
export function serializeExtras(extras: ExtrasByPrice) {
  return JSON.stringify(extras);
}

function parseExtras(value: string | undefined): ExtrasByPrice {
  return value ? (JSON.parse(value) as ExtrasByPrice) : {};
}

/** Every PDF in an order: the product itself plus extras added at checkout. */
export async function getOrderedDownloads(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
): Promise<DownloadableProductType[]> {
  const ordered = new Set<string | undefined>([session.metadata?.productType]);
  const extras = parseExtras(session.metadata?.extras);

  if (Object.keys(extras).length > 0) {
    const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
      limit: 100,
    });
    for (const { price } of lineItems.data) {
      if (price) ordered.add(extras[price.id]);
    }
  }

  return downloadableProductTypes.filter((type) => ordered.has(type));
}
