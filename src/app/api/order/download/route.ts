import { type NextRequest, NextResponse } from "next/server";
import {
  getProductDownloadUrl,
  isDownloadableProductType,
} from "@/lib/handbook-download";
import { getOrderedDownloads } from "@/lib/order";
import {
  getOrderPageUrl,
  isOrderLinkActive,
  isPaidOrder,
  isRefunded,
  retrieveOrder,
} from "@/lib/order-access";
import { createStripeClient } from "@/lib/stripe";

function redirect(url: URL | string) {
  return NextResponse.redirect(url, {
    status: 303,
    headers: { "Cache-Control": "private, no-store" },
  });
}

/** Checks the order again on every click, then opens a short-lived PDF link. */
export async function GET(request: NextRequest) {
  const { session_id, product, ...link } = Object.fromEntries(
    request.nextUrl.searchParams,
  );
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!session_id || !secretKey) {
    return redirect(new URL("/shop/success", request.nextUrl.origin));
  }

  const orderPage = new URL("/shop/success", request.nextUrl.origin);
  for (const [key, value] of request.nextUrl.searchParams) {
    if (key !== "product") orderPage.searchParams.set(key, value);
  }

  try {
    const stripe = createStripeClient(secretKey);
    const session = await retrieveOrder(stripe, session_id);
    orderPage.pathname = getOrderPageUrl(session).pathname;

    // The order page explains why there is nothing to download.
    if (
      !isPaidOrder(session) ||
      isRefunded(session) ||
      !isOrderLinkActive(session, link, secretKey)
    ) {
      return redirect(orderPage);
    }

    const ordered = await getOrderedDownloads(stripe, session);
    if (!isDownloadableProductType(product) || !ordered.includes(product)) {
      return redirect(orderPage);
    }

    return redirect(await getProductDownloadUrl(product));
  } catch (error) {
    console.error("Failed to open an order download:", error);
    orderPage.searchParams.set("notice", "download-failed");
    return redirect(orderPage);
  }
}
