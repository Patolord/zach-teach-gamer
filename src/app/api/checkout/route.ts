import { type NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { hasEventEnded } from "@/data/events";
import { defaultLocale, type Locale, locales } from "@/i18n/config";
import { serializeExtras } from "@/lib/order";
import { isShopProductType, type ShopProductType } from "@/lib/shop-products";
import { createStripeClient } from "@/lib/stripe";

/** Stable label so this shop flow can be compared in the Stripe Dashboard. */
const shopCheckoutIntegrationId = "teacher-gamer-shop-bvkqmwnx";

const workshopPriceId =
  process.env.STRIPE_LEVEL1_WORKSHOP_PRICE_ID ??
  "price_1To7HtIDMam6NySx5ztOftuW";
const productPriceEnv: Record<ShopProductType, string | undefined> = {
  handbook: process.env.STRIPE_PRICE_ID,
  level1_workshop: workshopPriceId,
  screen_landscape: process.env.STRIPE_SCREEN_LANDSCAPE_PRICE_ID,
  screen_portrait: process.env.STRIPE_SCREEN_PORTRAIT_PRICE_ID,
};

/** PDFs a handbook buyer can add to the order on Stripe's checkout page. */
const handbookExtras = ["screen_landscape", "screen_portrait"] as const;

function isLocale(value: string | null | undefined): value is Locale {
  return locales.some((locale) => locale === value);
}

function resolveCheckoutLocale(
  request: NextRequest,
  explicitLocale: string | null,
): Locale {
  if (isLocale(explicitLocale)) return explicitLocale;
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  if (isLocale(cookieLocale)) return cookieLocale;
  return defaultLocale;
}

function shopUrl(origin: string, locale: Locale, path = "") {
  const prefix = locale === "pt-BR" ? "/pt" : "";
  return `${origin}${prefix}/shop${path}`;
}

/** Sends the buyer back to the shop, which explains what happened. */
function redirectToShop(
  request: NextRequest,
  locale: Locale,
  notice?: "error" | "closed",
) {
  const query = notice ? `?checkout=${notice}` : "";
  return NextResponse.redirect(
    shopUrl(request.nextUrl.origin, locale, query),
    303,
  );
}

function isSalesClosed(productType: ShopProductType) {
  return productType === "level1_workshop" && hasEventEnded("level1Workshop");
}

function checkoutErrorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown error";
  const isProduction = process.env.VERCEL_ENV === "production";

  return NextResponse.json(
    {
      error: "Failed to create checkout session",
      ...(isProduction ? {} : { message }),
    },
    { status: 500 },
  );
}

async function createCheckoutSession(
  request: NextRequest,
  productType: ShopProductType,
  locale: Locale,
) {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

  if (!stripeSecretKey) {
    throw new Error("Stripe checkout is not configured");
  }

  const stripe = createStripeClient(stripeSecretKey);
  const priceId = productPriceEnv[productType];

  if (!priceId) {
    throw new Error(`Price ID not configured for ${productType}`);
  }

  const origin = request.nextUrl.origin;

  const extras =
    productType === "handbook"
      ? handbookExtras.flatMap((extra) => {
          const price = productPriceEnv[extra];
          return price ? [{ extra, price }] : [];
        })
      : [];

  const params: Stripe.Checkout.SessionCreateParams = {
    line_items: [{ price: priceId, quantity: 1 }],
    mode: "payment",
    locale: locale === "pt-BR" ? "pt-BR" : "en",
    customer_creation: "always",
    billing_address_collection: "auto",
    integration_identifier: shopCheckoutIntegrationId,
    metadata: {
      productType,
      locale,
    },
    success_url: shopUrl(
      origin,
      locale,
      "/success?session_id={CHECKOUT_SESSION_ID}",
    ),
    cancel_url: shopUrl(origin, locale, `/cancel?product=${productType}`),
  };

  if (extras.length === 0) return stripe.checkout.sessions.create(params);

  try {
    return await stripe.checkout.sessions.create({
      ...params,
      optional_items: extras.map(({ price }) => ({ price, quantity: 1 })),
      metadata: {
        ...params.metadata,
        extras: serializeExtras(
          Object.fromEntries(extras.map(({ extra, price }) => [price, extra])),
        ),
      },
    });
  } catch (error) {
    if (!(error instanceof Stripe.errors.StripeInvalidRequestError)) {
      throw error;
    }
    // A misconfigured extra must not stop the handbook from being sold.
    console.error("Checkout extras rejected, selling without them:", error);
    return stripe.checkout.sessions.create(params);
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const locale = resolveCheckoutLocale(request, searchParams.get("locale"));
  const productType = searchParams.get("productType") ?? "handbook";

  if (!isShopProductType(productType)) return redirectToShop(request, locale);
  if (isSalesClosed(productType)) {
    return redirectToShop(request, locale, "closed");
  }

  try {
    const session = await createCheckoutSession(request, productType, locale);

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL");
    }

    return NextResponse.redirect(session.url);
  } catch (error) {
    console.error("Stripe checkout redirect error:", error);
    return redirectToShop(request, locale, "error");
  }
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    locale?: string;
    productType?: string;
  } | null;
  const productType = body?.productType ?? "handbook";

  if (!isShopProductType(productType)) {
    return NextResponse.json({ error: "Unknown product" }, { status: 400 });
  }
  if (isSalesClosed(productType)) {
    return NextResponse.json({ error: "Sales have closed" }, { status: 410 });
  }

  try {
    const locale = resolveCheckoutLocale(request, body?.locale ?? null);
    const session = await createCheckoutSession(request, productType, locale);

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return checkoutErrorResponse(error);
  }
}
