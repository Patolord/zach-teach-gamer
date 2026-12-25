import { Handshake, Landmark } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageShell from "@/components/shared/PageShell";
import {
  PARTNER_INTAKE_SURVEY_URL,
  SPONSOR_INTAKE_SURVEY_URL,
} from "@/config/surveys";
import { partnerOrganizations } from "@/data/partners";
import { getPathname } from "@/i18n/navigation";
import type { LocaleParams } from "@/i18n/params";
import { MEDIA } from "@/lib/media";

const surveys = [
  { id: "partner", href: PARTNER_INTAKE_SURVEY_URL, icon: Handshake },
  { id: "sponsor", href: SPONSOR_INTAKE_SURVEY_URL, icon: Landmark },
] as const;

type PageProps = { params: LocaleParams };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "partners.metadata" });
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function PartnersPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("partners");

  return (
    <PageShell
      background={MEDIA.backgrounds.contact}
      overlayClassName="bg-black/80"
      backLabel={t("backToHome")}
      backClassName="text-white/70 hover:text-white"
      footerClassName="h-16"
    >
      <div className="container mx-auto max-w-4xl px-4 pt-10 pb-12 text-center space-y-5">
        <p className="text-sm font-bold uppercase tracking-widest text-accent">
          {t("hero.eyebrow")}
        </p>
        <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
          {t.rich("hero.title", {
            accent: (chunks) => <span className="text-accent">{chunks}</span>,
          })}
        </h1>
        <p className="text-lg text-white/75 max-w-2xl mx-auto leading-relaxed">
          {t("hero.body")}
        </p>
      </div>

      <div className="container mx-auto px-4 pb-16 max-w-5xl">
        <h2 className="text-xl font-semibold text-white text-center mb-8">
          {t("featured.title")}
        </h2>
        <ul className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
          {partnerOrganizations.map((org) => (
            <li key={org.id} className="h-full">
              <a
                href={org.website}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("featured.visit", { name: org.name })}
                className="group block h-full"
              >
                <div className="relative mx-auto h-32 w-full overflow-hidden sm:h-40">
                  <div className="absolute inset-x-8 top-1/2 h-12 -translate-y-1/2 rounded-full bg-accent/20 blur-2xl transition-opacity duration-300 group-hover:opacity-80" />
                  <Image
                    src={org.logoSrc}
                    alt={org.name}
                    fill
                    className={`relative object-contain drop-shadow-[0_16px_36px_rgba(0,0,0,0.55)] ${org.logoClassName ?? ""}`}
                    sizes="(max-width: 768px) 100vw, 384px"
                  />
                </div>
                <p className="mt-4 text-center text-base font-semibold text-white/85 transition-colors group-hover:text-accent">
                  {org.name}
                </p>
                <p className="mx-auto mt-2 max-w-md text-center text-sm leading-relaxed text-white/55 transition-colors group-hover:text-white/75">
                  {t(`organizations.${org.id}.description`)}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="container mx-auto px-4 pb-24 max-w-4xl">
        <h2 className="text-xl font-semibold text-white text-center mb-3">
          {t("workWithUs.title")}
        </h2>
        <p className="text-center text-white/60 mb-10 max-w-xl mx-auto">
          {t("workWithUs.body")}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {surveys.map(({ id, href, icon: Icon }) => (
            <a
              key={id}
              href={href || getPathname({ href: "/contact", locale })}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col gap-4 rounded-xl border-2 border-primary-light/50 bg-white/10 px-5 py-6 backdrop-blur-sm transition-all duration-300 hover:border-accent hover:bg-accent hover:shadow-[0_0_24px_rgba(218,255,13,0.25)]"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 group-hover:bg-white/20">
                  <Icon className="h-6 w-6 text-lighter group-hover:text-background" />
                </div>
                <div className="text-left min-w-0">
                  <p className="text-lg font-bold text-lighter group-hover:text-background">
                    {t(`workWithUs.${id}.title`)}
                  </p>
                  <p className="text-sm text-lighter/75 group-hover:text-background/90 mt-0.5">
                    {t(`workWithUs.${id}.body`)}
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-accent group-hover:text-background">
                {t(`workWithUs.${id}.cta`)}
              </span>
            </a>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
