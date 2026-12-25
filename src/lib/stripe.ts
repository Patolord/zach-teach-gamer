import Stripe from "stripe";

/**
 * Pinned to the current stable Stripe API version.
 * Source: https://docs.stripe.com/api/versioning (2026-12-16.endive).
 * Stripe Node 23.4.0 bundles this same version.
 */
const stripeApiVersion = "2026-12-16.endive" as const;

export function createStripeClient(secretKey: string) {
  return new Stripe(secretKey, {
    apiVersion: stripeApiVersion,
  });
}
