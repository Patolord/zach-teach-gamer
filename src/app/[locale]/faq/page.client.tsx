"use client";

import {
  BookOpenIcon,
  ChevronDownIcon,
  CreditCardIcon,
  GraduationCapIcon,
  HelpCircleIcon,
  ShoppingBagIcon,
  UsersIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import PageShell from "@/components/shared/PageShell";
import { Button } from "@/components/ui/button";
import { titleColors } from "@/components/ui/title-colors";
import { DISCORD_URL } from "@/data/social-links";
import { Link } from "@/i18n/navigation";
import { MEDIA } from "@/lib/media";

const faqCategories = [
  {
    id: "gettingStarted",
    icon: GraduationCapIcon,
    faqs: ["whatIsGbl", "rpgExperience", "ageGroups", "implementationTime"],
  },
  {
    id: "courses",
    icon: BookOpenIcon,
    faqs: [
      "courseLength",
      "courseIncludes",
      "accessAfterCompletion",
      "prerequisites",
      "groupTraining",
    ],
  },
  {
    id: "pricing",
    icon: CreditCardIcon,
    faqs: [
      "courseCost",
      "refunds",
      "paymentPlans",
      "educatorDiscounts",
      "schoolReimbursement",
    ],
  },
  {
    id: "community",
    icon: UsersIcon,
    faqs: ["communityAccess", "gettingHelp", "collaboration", "networking"],
  },
  {
    id: "shop",
    icon: ShoppingBagIcon,
    faqs: ["products", "digitalPhysical", "shipping", "returns"],
  },
  {
    id: "technical",
    icon: HelpCircleIcon,
    faqs: [
      "devices",
      "software",
      "accessPurchases",
      "sharingAccess",
      "dataSecurity",
    ],
  },
] as const;

const resources = [
  { id: "docs", icon: BookOpenIcon, href: "/home" },
  { id: "community", icon: UsersIcon, href: DISCORD_URL },
  { id: "trial", icon: GraduationCapIcon, href: "/home" },
] as const;

const stats = ["educators", "students", "satisfaction", "support"] as const;

export default function FAQPage() {
  const t = useTranslations("faq");
  const [openItems, setOpenItems] = useState<string[]>([]);

  const toggleItem = (id: string) =>
    setOpenItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );

  return (
    <PageShell
      background={MEDIA.backgrounds.contact}
      backLabel={t("backToHome")}
      backClassName="text-lighter/80 hover:text-lighter"
    >
      <div className="container mx-auto px-4 py-6 md:py-10">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 border border-accent/30 text-accent">
              <HelpCircleIcon className="w-4 h-4" />
              <span className="text-sm font-semibold">{t("hero.badge")}</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              {t.rich("hero.title", titleColors)}
            </h1>

            <p className="text-xl text-lighter/90 leading-relaxed max-w-3xl mx-auto">
              {t.rich("hero.intro", {
                link: (chunks) => (
                  <Link
                    href="/contact"
                    className="text-accent hover:text-accent-light underline"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <div
                key={stat}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-primary-light/20 text-center"
              >
                <div className="text-3xl font-bold text-lighter mb-2">
                  {t(`stats.${stat}.value`)}
                </div>
                <div className="text-lighter/70 text-sm">
                  {t(`stats.${stat}.label`)}
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-8">
            {faqCategories.map((category) => (
              <div key={category.id} className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                    <category.icon className="w-6 h-6 text-accent" />
                  </div>
                  <h2 className="text-3xl font-bold text-accent">
                    {t(`categories.${category.id}`)}
                  </h2>
                </div>
                <div className="space-y-3">
                  {category.faqs.map((faqId) => (
                    <div
                      key={faqId}
                      className="bg-white/10 backdrop-blur-sm rounded-xl border border-primary-light/20 overflow-hidden transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => toggleItem(faqId)}
                        aria-expanded={openItems.includes(faqId)}
                        className="w-full flex items-center justify-between p-6 text-left hover:bg-white/5 transition-colors"
                      >
                        <span className="text-lg font-semibold text-lighter pr-4">
                          {t(`items.${faqId}.question`)}
                        </span>
                        <ChevronDownIcon
                          className={`w-6 h-6 text-accent flex-shrink-0 transition-transform ${
                            openItems.includes(faqId) ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      <div
                        inert={!openItems.includes(faqId)}
                        className={`overflow-hidden transition-all duration-300 ${
                          openItems.includes(faqId)
                            ? "max-h-96 opacity-100"
                            : "max-h-0 opacity-0"
                        }`}
                      >
                        <div className="px-6 pb-6 pt-0 text-lighter/80 leading-relaxed">
                          {t(`items.${faqId}.answer`)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="bg-gradient-to-br from-accent/20 to-transparent rounded-xl p-8 md:p-12 border border-accent/30 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              {t.rich("stillQuestions.title", titleColors)}
            </h2>
            <p className="text-xl text-lighter/80 max-w-2xl mx-auto">
              {t("stillQuestions.body")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                size="lg"
                className="text-lg font-bold bg-accent hover:bg-accent-light text-background px-8 py-6"
                asChild
              >
                <Link href="/contact">
                  {t("stillQuestions.contactSupport")}
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg font-bold bg-accent text-background px-8 py-6"
                asChild
              >
                <Link href="/home">{t("stillQuestions.browseCourses")}</Link>
              </Button>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {resources.map(({ id, icon: Icon, href }) => (
              <div
                key={id}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-primary-light/20"
              >
                <Icon className="w-10 h-10 text-accent mb-4" />
                <h3 className="text-xl font-bold text-accent mb-3">
                  {t(`resources.${id}.title`)}
                </h3>
                <p className="text-lighter/80 mb-4">
                  {t(`resources.${id}.body`)}
                </p>
                <Link
                  href={href}
                  {...(href === DISCORD_URL && {
                    target: "_blank",
                    rel: "noopener noreferrer",
                  })}
                  className="text-accent hover:text-accent-light font-semibold"
                >
                  {t(`resources.${id}.link`)}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
