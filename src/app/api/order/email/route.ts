import { type NextRequest, NextResponse } from "next/server";
import {
  getOrderPageUrl,
  isPaidOrder,
  isRefunded,
  retrieveOrder,
} from "@/lib/order-access";
import { sendOrderEmail, startOfHour } from "@/lib/order-email";
import { createStripeClient } from "@/lib/stripe";

/** Emails a new order link to the address used at checkout, and nowhere else. */
export async function POST(request: NextRequest) {
  const orderPage = new URL("/shop/success", request.nextUrl.origin);
  const form = await request.formData().catch(() => null);
  const sessionId = form?.get("session_id");
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (typeof sessionId !== "string" || !sessionId || !secretKey) {
    return NextResponse.redirect(orderPage, 303);
  }
  orderPage.searchParams.set("session_id", sessionId);

  try {
    const stripe = createStripeClient(secretKey);
    const session = await retrieveOrder(stripe, sessionId);
    orderPage.pathname = getOrderPageUrl(session).pathname;

    if (isPaidOrder(session) && !isRefunded(session)) {
      const isSent = await sendOrderEmail(
        stripe,
        session,
        startOfHour(),
        secretKey,
      );
      orderPage.searchParams.set(
        "notice",
        isSent ? "email-sent" : "email-failed",
      );
    }
  } catch (error) {
    console.error("Failed to email a new order link:", error);
    orderPage.searchParams.set("notice", "email-failed");
  }

  return NextResponse.redirect(orderPage, 303);
}
