import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import DonateLink from "@/components/ui/donate-link";
import ShinyText from "@/components/ui/shinytext";
import { allSocialLinks } from "@/data/social-links";
import { MEDIA } from "@/lib/media";

export default function ContactSection() {
  const t = useTranslations("home.contact");

  return (
    <section
      id="contact-section"
      className="relative w-full min-h-screen flex items-center justify-center bg-cover bg-center py-40"
      style={{ backgroundImage: `url('${MEDIA.backgrounds.contact}')` }}
    >
      <div className="absolute inset-0 bg-background/40" />
      <div className="absolute top-0 left-0 right-0 h-px opacity-60 bg-gradient-to-r from-transparent via-accent to-transparent" />
      <div className="absolute top-0 left-0 right-0 h-24 pointer-events-none bg-gradient-to-b from-secondary-soft to-transparent" />

      <div
        data-animate
        className="container mx-auto px-8 py-16 max-w-4xl relative z-10"
      >
        <h2 className="text-6xl font-bold mb-8 text-center max-[1000px]:text-4xl font-aladin">
          <ShinyText>{t("title")}</ShinyText>
        </h2>
        <p className="text-xl mb-4 text-center max-w-2xl mx-auto text-lighter">
          {t("subtitle")}
        </p>
        <p className="text-lg mb-12 text-center max-w-2xl mx-auto text-lighter/80">
          {t("description")}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {allSocialLinks.map(({ name, href, icon: Icon, color }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 px-5 py-4 rounded-xl backdrop-blur-sm border-2 transition-all duration-300 bg-white/10 border-primary-light hover:bg-(--brand) hover:border-(--brand) hover:shadow-[0_0_20px_color-mix(in_srgb,var(--brand)_50%,transparent)]"
              style={{ "--brand": color } as CSSProperties}
              aria-label={name}
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white/10 group-hover:bg-white/20 transition-colors">
                <Icon className="w-6 h-6 transition-colors text-lighter group-hover:text-white" />
              </div>
              <span className="font-semibold text-lg transition-colors text-lighter group-hover:text-white">
                {name}
              </span>
            </a>
          ))}
        </div>

        <div className="text-center mt-12">
          <DonateLink>{t("support")}</DonateLink>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none bg-gradient-to-t from-secondary-soft to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px opacity-60 bg-gradient-to-r from-transparent via-accent to-transparent" />
    </section>
  );
}
