import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { sendOrderEmail, startOfHour } from "@/lib/order-email";
import { createStripeClient } from "@/lib/stripe";

/**
 * Retries of an event must build the same email, so its link counts from the
 * event. An event resent by hand much later gets a link that still works.
 */
function getLinkIssueTime(event: Stripe.Event) {
  const day = 24 * 60 * 60;
  const isRecent = event.created + day > Date.now() / 1000;
  return isRecent ? event.created : startOfHour();
}

export async function POST(request: Request) {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeSecretKey || !stripeWebhookSecret) {
    console.error("Stripe webhook environment variables are missing");
    return NextResponse.json(
      { error: "Stripe webhook is not configured" },
      { status: 500 },
    );
  }

  const stripe = createStripeClient(stripeSecretKey);
  const payload = await request.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing Stripe signature" },
      { status: 400 },
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      payload,
      signature,
      stripeWebhookSecret,
    );
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 },
    );
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object;
      if (session.payment_status !== "unpaid") {
        await sendOrderEmail(
          stripe,
          session,
          getLinkIssueTime(event),
          stripeSecretKey,
        );
      }
    }

    if (event.type === "checkout.session.async_payment_failed") {
      console.error("Stripe async payment failed", {
        sessionId: event.data.object.id,
        productType: event.data.object.metadata?.productType,
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook handler error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}
