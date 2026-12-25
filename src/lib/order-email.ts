import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import type Stripe from "stripe";
import { defaultLocale, locales } from "@/i18n/config";
import { getOrderedDownloads } from "@/lib/order";
import { createOrderLink } from "@/lib/order-access";

/**
 * Emails the buyer a link to their order page. It only ever goes to the address
 * used at checkout. Returns false when there is no address or nothing to
 * download.
 *
 * `issuedAt` (Unix seconds) sets when the link expires. Calls with the same
 * value send one email, because Resend drops repeats of an idempotency key.
 */
export async function sendOrderEmail(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
  issuedAt: number,
  secretKey: string,
) {
  const email = session.customer_details?.email ?? session.customer_email;
  if (!email) return false;

  const downloads = await getOrderedDownloads(stripe, session);
  if (downloads.length === 0) return false;

  const resendApiKey = process.env.RESEND_API_KEY;
  const orderConfirmFromEmail = process.env.ORDER_CONFIRM_FROM_EMAIL;

  if (!resendApiKey || !orderConfirmFromEmail) {
    throw new Error(
      "RESEND_API_KEY or ORDER_CONFIRM_FROM_EMAIL is missing, so the paid download email was not sent",
    );
  }

  const locale = hasLocale(locales, session.metadata?.locale)
    ? session.metadata.locale
    : defaultLocale;
  const t = await getTranslations({ locale, namespace: "orderEmail" });
  const count = downloads.length;
  const product = new Intl.ListFormat(locale).format(
    downloads.map((type) => t(`productLabels.${type}`)),
  );
  const link = createOrderLink(session, issuedAt, secretKey);
  const href = link.url.replaceAll("&", "&amp;");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `order-email/${session.id}/${link.expires}`,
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
          <p><a href="${href}" style="display: inline-block; padding: 12px 24px; border-radius: 8px; background: #fbbf24; color: #18181b; font-weight: bold; text-decoration: none;">${t("button", { count })}</a></p>
          <p style="word-break: break-all;"><a href="${href}">${href}</a></p>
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
  return true;
}

/** Limits an order to one new link email per clock hour. */
export function startOfHour() {
  const hour = 60 * 60;
  return Math.floor(Date.now() / 1000 / hour) * hour;
}
