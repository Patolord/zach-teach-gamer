"use client";

import { ArrowDown, ArrowRight, Shield, Star, Users } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import RandomTestimonialQuote from "@/components/testimonials/RandomTestimonialQuote";
import { Button } from "@/components/ui/button";
import SectionEdge from "@/components/ui/section-edge";
import ShinyText from "@/components/ui/shinytext";
import { Link } from "@/i18n/navigation";
import { MEDIA } from "@/lib/media";
import ShopSectionCard from "../shop/ShopSectionCard";

const features = [
  { id: "proven", icon: Shield },
  { id: "classrooms", icon: Users },
  { id: "expert", icon: Star },
] as const;

const bullets = ["pages", "skills", "designed", "hours"] as const;

const ctaClassName =
  "font-semibold px-8 bg-accent hover:bg-accent-light text-background transition-all duration-300 shadow-[0_4px_20px_var(--color-accent-glow),0_0_40px_var(--color-secondary-soft)] hover:shadow-[0_6px_30px_var(--color-accent),0_0_50px_var(--color-secondary)]";

export default function CombinedHeroSection() {
  const t = useTranslations("home");

  return (
    <section
      id="hero-section"
      className="relative w-full overflow-hidden bg-cover bg-center"
      style={{ backgroundImage: `url('${MEDIA.backgrounds.hero}')` }}
    >
      <div className="absolute inset-0 animate-hero-fade-in bg-background/40" />

      <div className="container mx-auto px-4 py-12 md:py-16 lg:py-24 relative z-10 animate-hero-fade-in">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-balance">
              <ShinyText color="var(--color-primary)">
                {t.rich("hero.title", {
                  highlight: (chunks) => (
                    <span
                      className="bg-clip-text text-transparent"
                      style={{
                        backgroundImage:
                          "linear-gradient(135deg, var(--color-accent) 0%, var(--color-secondary) 50%, var(--color-accent) 100%)",
                      }}
                    >
                      {chunks}
                    </span>
                  ),
                })}
              </ShinyText>
            </h1>

            <p className="text-lg md:text-xl leading-relaxed max-w-xl text-lighter">
              {t("hero.description")}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className={`text-lg ${ctaClassName}`}
                onClick={() =>
                  document
                    .getElementById("courses-section")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                {t("hero.exploreCourses")}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="font-semibold text-lg px-8 text-white hover:text-accent-foreground transition-all duration-300 bg-transparent dark:bg-transparent hover:bg-primary-subtle dark:hover:bg-primary-subtle border-2 border-primary-light dark:border-primary-light"
                asChild
              >
                <Link href="/media">{t("hero.watchHowItWorks")}</Link>
              </Button>
            </div>

            <div className="flex flex-wrap gap-6 pt-4">
              {features.map(({ id, icon: Icon }) => (
                <div key={id} className="flex items-center gap-2">
                  <Icon className="w-5 h-5 text-accent" />
                  <span className="text-sm font-medium text-lighter">
                    {t(`hero.features.${id}`)}
                  </span>
                </div>
              ))}
            </div>

            <RandomTestimonialQuote tags={["hero", "training", "educator"]} />
          </div>

          <div className="relative">
            <div className="aspect-square overflow-hidden rounded-4xl bg-white border-4 border-primary shadow-[0_25px_50px_-12px_var(--color-primary-glow),0_0_60px_var(--color-primary-subtle)]">
              <Image
                src={MEDIA.hero.image}
                alt={t("hero.imageAlt")}
                fill
                className="object-cover rounded-4xl transparent"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Scroll down indicator */}
      <div className="absolute bottom-12 sm:bottom-16 left-1/2 transform -translate-x-1/2 z-10 animate-hero-fade-in">
        <div className="flex flex-col items-center gap-2 animate-bounce">
          <span className="text-sm uppercase tracking-wider text-lighter">
            {t("hero.scroll")}
          </span>
          <ArrowDown
            className="w-6 h-6 text-accent"
            role="img"
            aria-label={t("hero.scrollDownLabel")}
          />
        </div>
      </div>

      {/* Handbook */}
      <div className="pt-20 pb-40 flex justify-center items-center relative">
        <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 max-w-5xl w-full px-6 md:px-8 relative z-10">
          <div className="flex justify-center shrink-0 mb-6 md:mb-0">
            <ShopSectionCard />
          </div>

          <div className="flex flex-col text-left space-y-6 md:space-y-4 w-full text-lighter">
            <h1 className="text-3xl md:text-4xl">
              <ShinyText>{t("handbook.title")}</ShinyText>
            </h1>

            <h2 className="text-base md:text-lg leading-relaxed">
              {t("handbook.subtitle")}
            </h2>

            <ul className="list-disc list-inside text-sm md:text-base space-y-2">
              {bullets.map((id) => (
                <li key={id}>{t(`handbook.bullets.${id}`)}</li>
              ))}
            </ul>

            <h2 className="text-base md:text-lg leading-relaxed">
              {t("handbook.framework")}
            </h2>

            <Link href="/shop">
              <button
                type="button"
                className={`self-start py-3 rounded-full ${ctaClassName}`}
              >
                {t("handbook.cta")}
              </button>
            </Link>
          </div>
        </div>

        <SectionEdge side="bottom" />
      </div>
    </section>
  );
}
