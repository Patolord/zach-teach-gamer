import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import type { LocaleParams } from "@/i18n/params";
import ScopedMessages from "@/i18n/ScopedMessages";
import { MEDIA } from "@/lib/media";
import { displayPrices } from "@/lib/shop-products";
import { siteUrl } from "@/lib/site-url";
import PageContent from "./page.client";

type PageProps = { params: LocaleParams };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.metadata" });
  const title = t("title");
  const description = t("description");

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [MEDIA.assets.bookCover],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [MEDIA.assets.bookCover],
    },
  };
}

/** Server wrapper: pins the locale so this client page can be prerendered. */
export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("shop");
  const url = `${siteUrl}${getPathname({ href: "/shop", locale })}`;

  const products = [
    {
      name: t("products.handbookPdf.name"),
      image: MEDIA.assets.bookCover,
      price: displayPrices.handbook,
    },
    {
      name: t("products.screenLandscape.name"),
      image: MEDIA.assets.bookCover3,
      price: displayPrices.screen_landscape,
    },
    {
      name: t("products.screenPortrait.name"),
      image: MEDIA.assets.bookCover4,
      price: displayPrices.screen_portrait,
    },
  ];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": products.map(({ name, image, price }) => ({
      "@type": "Product",
      name,
      image,
      description: t("metadata.description"),
      brand: { "@type": "Brand", name: "Teacher-Gamer" },
      offers: {
        "@type": "Offer",
        url,
        price: price.amount,
        priceCurrency: price.currency,
        availability: "https://schema.org/InStock",
      },
    })),
  };

  return (
    <ScopedMessages namespaces={["home", "shop"]}>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD built from our own copy, with "<" escaped
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <PageContent />
    </ScopedMessages>
  );
}
