import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { LocaleParams } from "@/i18n/params";
import ScopedMessages from "@/i18n/ScopedMessages";
import { isShopProductType } from "@/lib/shop-products";
import PageContent from "./page.client";

type CancelPageProps = {
  params: LocaleParams;
  searchParams: Promise<{ product?: string }>;
};

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function Page({ params, searchParams }: CancelPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { product } = await searchParams;

  return (
    <ScopedMessages namespaces={["shop"]}>
      <PageContent product={isShopProductType(product) ? product : null} />
    </ScopedMessages>
  );
}
