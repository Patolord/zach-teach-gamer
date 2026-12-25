"use client";

import { useTranslations } from "next-intl";
import PageShell from "@/components/shared/PageShell";
import { Discord } from "@/components/ui/brand-icons";
import { Button } from "@/components/ui/button";
import DonateLink from "@/components/ui/donate-link";
import { DISCORD_URL, mainSocialLinks } from "@/data/social-links";
import { Link } from "@/i18n/navigation";
import { MEDIA } from "@/lib/media";

export default function ContactPage() {
  const t = useTranslations("contact");

  return (
    <PageShell
      background={MEDIA.backgrounds.contact}
      backLabel={t("backToHome")}
      backClassName="text-lighter/80 hover:text-accent"
      headerClassName="py-8"
    >
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold text-accent leading-tight">
              {t("hero.title")}
            </h1>

            <p className="text-xl text-lighter leading-relaxed max-w-3xl mx-auto">
              {t("hero.body")}
            </p>
          </div>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="backdrop-blur-sm rounded-xl p-8 border-2 bg-white/10 border-primary-light flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-[#5865F2]/20 flex items-center justify-center">
                  <Discord className="w-10 h-10 text-[#5865F2]" />
                </div>

                <h2 className="text-3xl md:text-4xl font-bold text-lighter">
                  {t.rich("discord.title", {
                    brand: (chunks) => (
                      <span className="text-[#5865F2]">{chunks}</span>
                    ),
                  })}
                </h2>

                <p className="text-lg text-lighter/80 max-w-xl leading-relaxed">
                  {t("discord.body")}
                </p>

                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 px-10 py-5 rounded-full font-bold text-xl transition-all duration-300 bg-[#5865F2] text-white hover:bg-[#4752C4] shadow-[0_4px_24px_rgba(88,101,242,0.35)] hover:shadow-[0_4px_32px_rgba(88,101,242,0.55)] hover:scale-105"
                >
                  <Discord className="w-6 h-6" />
                  {t("discord.cta")}
                </a>

                <p className="text-sm text-lighter/50">{t("discord.note")}</p>
              </div>
            </div>
            <div className="space-y-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-primary-light/20">
                <h3 className="text-2xl font-bold mb-6 text-lighter text-center">
                  {t("social.title")}
                </h3>
                <div className="flex items-center justify-center gap-6 flex-wrap">
                  {mainSocialLinks.map(({ id, href, icon: Icon }) => (
                    <a
                      key={id}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-center w-14 h-14 rounded-full backdrop-blur-sm border-2 transition-all duration-300 bg-white/10 border-primary-light hover:bg-accent hover:border-accent"
                      aria-label={t(`social.labels.${id}`)}
                    >
                      <Icon className="w-6 h-6 transition-colors text-lighter group-hover:text-background" />
                    </a>
                  ))}
                </div>
                <div className="text-center mt-8">
                  <DonateLink>{t("social.support")}</DonateLink>
                </div>
              </div>
            </div>
          </div>
          <div className="text-center">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-primary-light/20 inline-block">
              <h2 className="text-2xl font-bold text-accent mb-4">
                {t("faq.title")}
              </h2>
              <p className="text-lighter/80 mb-6 max-w-md">{t("faq.body")}</p>
              <Button
                size="lg"
                className="text-lg font-bold bg-accent hover:bg-accent-light text-background px-12 py-4 shadow-[0_4px_24px_rgba(218,255,13,0.25)] hover:shadow-[0_4px_24px_rgba(218,255,13,0.45)]"
                asChild
              >
                <Link href="/faq">{t("faq.cta")}</Link>
              </Button>
            </div>
          </div>
          <div className="bg-linear-to-br from-accent/20 to-transparent rounded-xl p-8 border border-accent/30 text-center space-y-6">
            <h2 className="text-3xl font-bold text-accent">{t("cta.title")}</h2>
            <p className="text-xl text-lighter/80 max-w-2xl mx-auto">
              {t("cta.body")}
            </p>
            <Button
              size="lg"
              className="text-lg font-bold bg-accent hover:bg-accent-light text-background px-12 py-6"
              asChild
            >
              <Link href="/home">{t("cta.button")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
