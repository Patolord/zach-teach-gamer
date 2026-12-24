import type { Messages } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import type { ComponentType } from "react";
import type { LocaleParams } from "./params";
import ScopedMessages from "./ScopedMessages";

/**
 * Builds the server `page.tsx` around a client page: pins the locale so the
 * page can be prerendered, and sends only the listed message namespaces.
 */
export function localizedPage(
  namespaces: readonly (keyof Messages)[],
  PageContent: ComponentType,
) {
  return async function Page({ params }: { params: LocaleParams }) {
    const { locale } = await params;
    setRequestLocale(locale);
    return (
      <ScopedMessages namespaces={namespaces}>
        <PageContent />
      </ScopedMessages>
    );
  };
}
