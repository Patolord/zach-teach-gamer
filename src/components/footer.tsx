"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { brandLogoSrc } from "@/lib/brand-logo";

function Modal({
  onClose,
  title,
  lastUpdated,
  children,
}: {
  onClose: () => void;
  title: string;
  lastUpdated: string;
  children: ReactNode;
}) {
  const t = useTranslations("footer");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        aria-label={t("closeModal")}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm cursor-default"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-2xl max-h-[80vh] mx-4 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            aria-label={t("closeModal")}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[calc(80vh-80px)] text-gray-300 prose prose-invert prose-sm">
          <div className="space-y-4">
            <p className="text-sm text-gray-400">{lastUpdated}</p>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

const termsSections = [
  "acceptance",
  "services",
  "accounts",
  "intellectualProperty",
  "payment",
  "liability",
  "changes",
  "contact",
] as const;

const privacySections = [
  "collection",
  "usage",
  "sharing",
  "security",
  "cookies",
  "rights",
  "children",
  "changes",
  "contact",
] as const;

/** Privacy sections that are an intro plus a bullet list. */
const privacyLists = {
  usage: ["provide", "transactions", "promotions", "respond", "analyze"],
  rights: ["access", "correct", "delete", "object", "portability"],
} as const;

function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      {children}
    </section>
  );
}

function BulletList({ intro, items }: { intro: string; items: string[] }) {
  return (
    <>
      <p>{intro}</p>
      <ul className="list-disc list-inside mt-2 space-y-1">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

function TermsContent() {
  const t = useTranslations("footer.terms");
  return termsSections.map((id) => (
    <LegalSection key={id} title={t(`sections.${id}.title`)}>
      <p>{t(`sections.${id}.body`)}</p>
    </LegalSection>
  ));
}

function PrivacyContent() {
  const t = useTranslations("footer.privacy");
  return privacySections.map((id) => (
    <LegalSection key={id} title={t(`sections.${id}.title`)}>
      {id === "usage" ? (
        <BulletList
          intro={t("sections.usage.intro")}
          items={privacyLists.usage.map((item) =>
            t(`sections.usage.items.${item}`),
          )}
        />
      ) : id === "rights" ? (
        <BulletList
          intro={t("sections.rights.intro")}
          items={privacyLists.rights.map((item) =>
            t(`sections.rights.items.${item}`),
          )}
        />
      ) : (
        <p>{t(`sections.${id}.body`)}</p>
      )}
    </LegalSection>
  ));
}

export default function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale();
  const [openDoc, setOpenDoc] = useState<"terms" | "privacy" | null>(null);
  const [visitorCount, setVisitorCount] = useState<number | null>(null);

  useEffect(() => {
    // Increment and fetch visitor count
    fetch("/api/visitor-count", { method: "POST" })
      .then((res) => res.json())
      .then((data) => setVisitorCount(data.count))
      .catch(() => setVisitorCount(null));
  }, []);

  return (
    <>
      <footer className="bg-gray-800 text-white">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="relative flex flex-col items-center gap-2 md:flex-row md:items-center md:gap-3">
            {/* Clears fixed tour poster (bottom-left); does not shift centered logo */}
            <div className="hidden md:block w-20 shrink-0" aria-hidden />

            <Link
              href="/"
              className="shrink-0 md:absolute md:left-1/2 md:top-1/2 md:z-10 md:-translate-x-1/2 md:-translate-y-1/2"
              aria-label={t("logoAriaLabel")}
            >
              <Image
                src={brandLogoSrc(locale)}
                alt={t("logoAlt")}
                width={1024}
                height={265}
                unoptimized
                className="h-16 w-auto max-w-[min(95vw,40rem)] object-contain sm:h-[4.25rem] md:h-24 lg:h-28"
              />
            </Link>

            <div className="flex w-full flex-col items-center gap-1 text-center md:ml-auto md:w-auto md:items-end md:text-right">
              <p className="text-xs md:text-sm leading-snug">
                {t("copyright", { year: new Date().getFullYear() })}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-xs md:justify-end md:text-sm">
                <button
                  type="button"
                  onClick={() => setOpenDoc("terms")}
                  className="text-gray-400 hover:text-white transition-colors underline-offset-2 hover:underline"
                >
                  {t("links.terms")}
                </button>
                <span className="text-gray-600">|</span>
                <button
                  type="button"
                  onClick={() => setOpenDoc("privacy")}
                  className="text-gray-400 hover:text-white transition-colors underline-offset-2 hover:underline"
                >
                  {t("links.privacy")}
                </button>
              </div>
              {visitorCount !== null && (
                <p className="text-xs text-gray-500">
                  {t("visitors", { count: visitorCount })}
                </p>
              )}
            </div>
          </div>
        </div>
      </footer>

      {openDoc && (
        <Modal
          onClose={() => setOpenDoc(null)}
          title={t(`${openDoc}.title`)}
          lastUpdated={t(`${openDoc}.lastUpdated`)}
        >
          {openDoc === "terms" ? <TermsContent /> : <PrivacyContent />}
        </Modal>
      )}
    </>
  );
}
