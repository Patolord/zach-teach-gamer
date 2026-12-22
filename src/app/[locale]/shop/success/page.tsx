import { CheckCircle, CircleX, Clock, Download, Mail } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type Stripe from "stripe";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { LocaleParams } from "@/i18n/params";
import {
  type DownloadableProductType,
  getProductDownloadUrl,
  isDownloadableProductType,
} from "@/lib/handbook-download";
import { MEDIA } from "@/lib/media";
import { getOrderedDownloads } from "@/lib/order";
import { createStripeClient } from "@/lib/stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

type SuccessPageProps = {
  params: LocaleParams;
  searchParams: Promise<{
    session_id?: string;
  }>;
};

type OrderState =
  | {
      status: "ready";
      downloads: { productType: DownloadableProductType; url: string }[];
      /** Some, but not all, download links could be created. */
      isIncomplete: boolean;
    }
  /** Paid, but the download links could not be created. */
  | { status: "pending" }
  /** Ordered with a payment method that takes time to clear. */
  | { status: "processing"; isDownload: boolean }
  /** Ordered with a payment method that takes time to clear, and it did not. */
  | { status: "failed" }
  /** Paid for something that is not a download. */
  | { status: "thanks" }
  | { status: "unknown" };

/** Order pages are private to the buyer. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** The session itself stays "unpaid" whether a payment is in flight or failed. */
function hasPaymentFailed({ payment_intent }: Stripe.Checkout.Session) {
  if (!payment_intent || typeof payment_intent === "string") return false;
  return (
    payment_intent.status === "requires_payment_method" ||
    payment_intent.status === "canceled"
  );
}

async function getOrderState(sessionId?: string): Promise<OrderState> {
  if (!sessionId || !stripeSecretKey) return { status: "unknown" };

  const stripe = createStripeClient(stripeSecretKey);
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent"],
    });
  } catch (error) {
    console.error("Failed to load Stripe success session:", error);
    return { status: "unknown" };
  }

  if (session.status !== "complete") return { status: "unknown" };

  const isDownload = isDownloadableProductType(session.metadata?.productType);
  if (session.payment_status === "unpaid") {
    if (hasPaymentFailed(session)) return { status: "failed" };
    return { status: "processing", isDownload };
  }
  if (!isDownload) return { status: "thanks" };

  try {
    const ordered = await getOrderedDownloads(stripe, session);
    const links = await Promise.all(
      ordered.map(async (productType) => {
        try {
          return { productType, url: await getProductDownloadUrl(productType) };
        } catch (error) {
          console.error(`Failed to create ${productType} download:`, error);
          return null;
        }
      }),
    );
    const downloads = links.filter((link) => link !== null);
    if (downloads.length === 0) return { status: "pending" };
    return {
      status: "ready",
      downloads,
      isIncomplete: downloads.length < ordered.length,
    };
  } catch (error) {
    console.error("Failed to load the items of a paid order:", error);
    return { status: "pending" };
  }
}

const icons = {
  ready: CheckCircle,
  thanks: CheckCircle,
  pending: CheckCircle,
  processing: Clock,
  failed: CircleX,
  unknown: Mail,
} as const;

const titleKeys = {
  ready: "success.title",
  thanks: "success.title",
  pending: "success.title",
  processing: "success.processingTitle",
  failed: "success.failedTitle",
  unknown: "success.unknownTitle",
} as const;

export default async function SuccessPage({
  params,
  searchParams,
}: SuccessPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("shop");
  const { session_id: sessionId } = await searchParams;
  const order = await getOrderState(sessionId);
  const Icon = icons[order.status];
  const needsSupport =
    order.status === "pending" ||
    order.status === "failed" ||
    order.status === "unknown" ||
    (order.status === "ready" && order.isIncomplete);

  return (
    <main className="relative min-h-screen flex items-center justify-center">
      <div
        className="fixed inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${MEDIA.backgrounds.hero}')` }}
      />
      <div className="fixed inset-0 bg-black/70" />

      <div className="relative z-10 text-center px-4 max-w-xl">
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-10 border border-white/20 space-y-6">
          <div className="w-20 h-20 mx-auto bg-amber-400/20 rounded-full flex items-center justify-center">
            <Icon className="w-10 h-10 text-amber-400" />
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {t(titleKeys[order.status])}
          </h1>

          <p className="text-white/80 text-lg">
            {order.status === "ready"
              ? order.isIncomplete
                ? t("success.incomplete")
                : t("success.ready", { count: order.downloads.length })
              : order.status === "processing" && !order.isDownload
                ? t("success.processingCourse")
                : t(`success.${order.status}`)}
          </p>

          <div className="pt-4 space-y-3">
            {order.status === "ready"
              ? order.downloads.map(({ productType, url }) => (
                  <Button
                    key={productType}
                    size="lg"
                    className="w-full bg-amber-400 hover:bg-amber-300 text-zinc-900 font-bold"
                    asChild
                  >
                    <a href={url} target="_blank" rel="noreferrer">
                      <Download className="w-5 h-5 mr-2" />
                      {t("success.download", {
                        product: t(`success.productLabels.${productType}`),
                      })}
                    </a>
                  </Button>
                ))
              : null}

            {needsSupport ? (
              <Button
                size="lg"
                className="w-full bg-amber-400 hover:bg-amber-300 text-zinc-900 font-bold"
                asChild
              >
                <Link href="/contact">{t("success.contactSupport")}</Link>
              </Button>
            ) : null}

            <Button
              size="lg"
              variant="outline"
              className="w-full border-white/30 text-white hover:bg-white/10 font-bold"
              asChild
            >
              <Link href="/home#courses-section">
                {t("success.exploreCourses")}
              </Link>
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="w-full border-white/30 text-white hover:bg-white/10 font-bold"
              asChild
            >
              <Link href="/shop">{t("success.continueShopping")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
