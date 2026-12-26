import { createHmac, timingSafeEqual } from "node:crypto";
import type Stripe from "stripe";
import { siteUrl } from "@/lib/site-url";

/**
 * An order page link gives the PDFs to whoever opens it, so it stops working
 * after a week. The buyer can then have a new one emailed to them.
 *
 * The link Stripe redirects to after payment carries only the session ID and
 * counts from checkout. Emailed links carry their own signed expiry.
 */
const linkLifetime = 7 * 24 * 60 * 60;

export type OrderLinkParams = {
  session_id?: string;
  expires?: string;
  signature?: string;
};

function sign(sessionId: string, expires: string, secretKey: string) {
  return createHmac("sha256", secretKey)
    .update(`order-link:${sessionId}:${expires}`)
    .digest();
}

function isSignatureValid(
  sessionId: string,
  { expires, signature }: OrderLinkParams,
  secretKey: string,
) {
  if (!expires || !signature) return false;
  const expected = sign(sessionId, expires, secretKey);
  const actual = Buffer.from(signature, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Loads an order with what is needed to see whether it failed or was refunded. */
export function retrieveOrder(stripe: Stripe, sessionId: string) {
  return stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["payment_intent.latest_charge"],
  });
}

/** Refunds show only on the charge: the session itself stays "paid". */
export function isRefunded({ payment_intent }: Stripe.Checkout.Session) {
  if (!payment_intent || typeof payment_intent === "string") return false;
  const charge = payment_intent.latest_charge;
  return typeof charge === "object" && charge !== null && charge.refunded;
}

export function isPaidOrder(session: Stripe.Checkout.Session) {
  return session.status === "complete" && session.payment_status !== "unpaid";
}

export function isOrderLinkActive(
  session: Stripe.Checkout.Session,
  params: OrderLinkParams,
  secretKey: string,
) {
  const now = Date.now() / 1000;
  if (session.created + linkLifetime > now) return true;
  return (
    isSignatureValid(session.id, params, secretKey) &&
    Number(params.expires) > now
  );
}

/** The buyer's order page, in the language they bought in. */
export function getOrderPageUrl(session: Stripe.Checkout.Session) {
  const successUrl =
    session.success_url ??
    `${siteUrl}/shop/success?session_id={CHECKOUT_SESSION_ID}`;
  return new URL(successUrl.replace("{CHECKOUT_SESSION_ID}", session.id));
}

/** An order page link that works for a week from `issuedAt` (Unix seconds). */
export function createOrderLink(
  session: Stripe.Checkout.Session,
  issuedAt: number,
  secretKey: string,
) {
  const expires = String(issuedAt + linkLifetime);
  const url = getOrderPageUrl(session);
  url.searchParams.set("expires", expires);
  url.searchParams.set(
    "signature",
    sign(session.id, expires, secretKey).toString("hex"),
  );
  return { url: url.toString(), expires };
}
