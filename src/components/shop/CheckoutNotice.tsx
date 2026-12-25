"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/** Explains why the checkout sent the buyer back to the shop. */
export default function CheckoutNotice() {
  const t = useTranslations("shop.notice");
  const notice = useSearchParams().get("checkout");

  if (notice !== "error" && notice !== "closed") return null;

  return (
    <div
      role="alert"
      className="mx-auto mb-8 max-w-6xl rounded-xl border-2 border-accent bg-background/90 px-6 py-4 text-center text-lg text-lighter"
    >
      {notice === "error"
        ? t.rich("error", {
            link: (chunks) => (
              <Link href="/contact" className="text-accent underline">
                {chunks}
              </Link>
            ),
          })
        : t("closed")}
    </div>
  );
}
