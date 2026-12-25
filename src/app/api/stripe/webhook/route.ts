import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import type Stripe from "stripe";
import { defaultLocale, type Locale, locales } from "@/i18n/config";
import type { DownloadableProductType } from "@/lib/handbook-download";
import { getOrderedDownloads } from "@/lib/order";
import { siteUrl } from "@/lib/site-url";
import { createStripeClient } from "@/lib/stripe";

async function fulfillCheckoutSession(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
) {
  if (session.payment_status === "unpaid") {
    return;
  }

  const email = session.customer_details?.email ?? session.customer_email;

  if (!email) return;

  const downloads = await getOrderedDownloads(stripe, session);
  if (downloads.length === 0) return;

  const locale = hasLocale(locales, session.metadata?.locale)
    ? session.metadata.locale
    : defaultLocale;

  await sendOrderEmail({ email, downloads, locale, session });
}

/**
 * The success page signs a fresh download link on every visit, so linking to it
 * keeps working after an individual download link expires.
 */
function getOrderPageUrl(session: Stripe.Checkout.Session) {
  const successUrl =
    session.success_url ??
    `${siteUrl}/shop/success?session_id={CHECKOUT_SESSION_ID}`;
  return successUrl.replace("{CHECKOUT_SESSION_ID}", session.id);
}

async function sendOrderEmail({
  email,
  downloads,
  locale,
  session,
}: {
  email: string;
  downloads: DownloadableProductType[];
  locale: Locale;
  session: Stripe.Checkout.Session;
}) {
  const resendApiKey = process.env.RESEND_API_KEY;
  const orderConfirmFromEmail = process.env.ORDER_CONFIRM_FROM_EMAIL;

  if (!resendApiKey || !orderConfirmFromEmail) {
    throw new Error(
      "RESEND_API_KEY or ORDER_CONFIRM_FROM_EMAIL is missing, so the paid download email was not sent",
    );
  }

  const t = await getTranslations({ locale, namespace: "orderEmail" });
  const count = downloads.length;
  const product = new Intl.ListFormat(locale).format(
    downloads.map((type) => t(`productLabels.${type}`)),
  );
  const orderPageUrl = getOrderPageUrl(session);

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
      // Stripe can deliver the same event more than once; send one email.
      "Idempotency-Key": `order-email/${session.id}`,
    },
    body: JSON.stringify({
      from: orderConfirmFromEmail,
      to: [email],
      subject: t("subject", { product }),
      html: `
        <div lang="${locale}" style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
          <p>${t("greeting")}</p>
          <p>${t("thanks", { product })}</p>
          <p>${t("instructions", { count })}</p>
          <p><a href="${orderPageUrl}" style="display: inline-block; padding: 12px 24px; border-radius: 8px; background: #fbbf24; color: #18181b; font-weight: bold; text-decoration: none;">${t("button", { count })}</a></p>
          <p style="word-break: break-all;"><a href="${orderPageUrl}">${orderPageUrl}</a></p>
          <p>${t("keep")}</p>
          <p>${t("help")}</p>
          <p>${t("signature")}</p>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to send download email: ${errorText}`);
  }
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
      await fulfillCheckoutSession(stripe, event.data.object);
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
