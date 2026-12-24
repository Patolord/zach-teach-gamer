"use client";

import {
  Award,
  CheckCircle,
  Clock,
  type LucideIcon,
  Users,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { CSSProperties, ReactNode } from "react";
import { calProps, useCalEmbed } from "@/components/home/calendar/cal-config";
import PageShell from "@/components/shared/PageShell";
import RandomTestimonialsGrid from "@/components/testimonials/RandomTestimonialsGrid";
import { Button } from "@/components/ui/button";
import { MEDIA } from "@/lib/media";
import type { TestimonialTag } from "@/lib/testimonials";

type CoursePageProps = {
  /** Theme color, e.g. `var(--color-course-level-1)` */
  color: string;
  badgeIcon: LucideIcon;
  badge: string;
  certification: string;
  heading: string;
  lead: string;
  stats: [duration: string, format: string, certification: string];
  testimonials: { title: string; tags: TestimonialTag[]; columns?: 1 | 2 };
  prerequisite?: string;
  cta: {
    title: string;
    description: string;
    highlight: string;
    highlightIcon?: LucideIcon;
  };
  learn: { icon: LucideIcon; title: string; description: string }[];
  features: string[];
  curriculum: { title: string; lessons: number }[];
  finalCta: { title: string; description: string; button: string };
};

const badgeClassName =
  "inline-flex items-center gap-2 px-4 py-2 rounded-full border";
const cardClassName =
  "bg-white/10 backdrop-blur-sm rounded-xl border border-white/20";

function IconLabel({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <>
      <Icon className="w-4 h-4" />
      <span className="text-sm font-semibold">{text}</span>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white">{title}</h2>
      {children}
    </div>
  );
}

/** Shared layout of the Level 1, 2 and 3 course pages. */
export default function CoursePage({
  color,
  badgeIcon,
  badge,
  certification,
  heading,
  lead,
  stats,
  testimonials,
  prerequisite,
  cta,
  learn,
  features,
  curriculum,
  finalCta,
}: CoursePageProps) {
  const t = useTranslations("courses.common");
  useCalEmbed();

  const ctaPoints = [
    { icon: CheckCircle, text: t("noCommitment") },
    { icon: Clock, text: t("fifteenMinuteCall") },
    { icon: cta.highlightIcon ?? Award, text: cta.highlight },
  ];
  const statIcons = [Clock, Users, Award];

  return (
    <PageShell
      background={MEDIA.backgrounds.courses}
      backHref="/home#courses-section"
      backLabel={t("backToCourses")}
      headerClassName="py-8"
    >
      <div
        className="container mx-auto px-4 py-12 md:py-20"
        style={{ "--course": color } as CSSProperties}
      >
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="space-y-6">
            <div className="flex gap-3 flex-wrap">
              <div
                className={`${badgeClassName} bg-(--course)/20 border-(--course)/30 text-(--course)`}
              >
                <IconLabel icon={badgeIcon} text={badge} />
              </div>
              <div
                className={`${badgeClassName} bg-(--course)/10 border-(--course)/20 text-white`}
              >
                <IconLabel icon={Award} text={certification} />
              </div>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">
              {heading}
            </h1>
            <p className="text-xl text-white/90 leading-relaxed max-w-3xl">
              {lead}
            </p>

            <div className="flex flex-wrap gap-6 pt-4">
              {statIcons.map((Icon, i) => (
                <div
                  key={stats[i]}
                  className="flex items-center gap-2 text-white/80"
                >
                  <Icon className="w-5 h-5 text-(--course)" />
                  <span>{stats[i]}</span>
                </div>
              ))}
            </div>
          </div>

          <RandomTestimonialsGrid
            {...testimonials}
            iconClassName="w-6 h-6 text-(--course)"
            accentClassName="text-(--course)"
            borderClassName="border-(--course)/20"
          />

          {prerequisite && (
            <div className="bg-(--course)/10 backdrop-blur-sm rounded-xl p-6 border border-(--course)/30">
              <p className="text-white/90">
                <strong className="text-(--course)">{t("prerequisite")}</strong>{" "}
                {prerequisite}
              </p>
            </div>
          )}

          <div className="relative bg-white/10 backdrop-blur-sm rounded-2xl p-8 md:p-10 border border-(--course)/30 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-(--course)/5 via-transparent to-(--course)/10 pointer-events-none" />
            <div className="relative flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1 text-center md:text-left">
                <h3 className="text-2xl font-bold text-white mb-3">
                  {cta.title}
                </h3>
                <p className="text-white/70 mb-5 leading-relaxed">
                  {cta.description}
                </p>
                <div className="flex flex-wrap gap-4 justify-center md:justify-start text-sm text-white/60">
                  {ctaPoints.map(({ icon: Icon, text }) => (
                    <span key={text} className="flex items-center gap-1.5">
                      <Icon className="w-4 h-4 text-(--course)" />
                      {text}
                    </span>
                  ))}
                </div>
              </div>
              <div className="shrink-0">
                <Button
                  size="lg"
                  className="text-lg font-bold text-white px-10 py-6 bg-(--course) hover:scale-105 transition-transform"
                  {...calProps}
                >
                  {t("enrollNow")}
                </Button>
              </div>
            </div>
          </div>

          <Section title={t("whatYouWillLearn")}>
            <div className="grid md:grid-cols-3 gap-6">
              {learn.map(({ icon: Icon, title, description }) => (
                <div key={title} className={`${cardClassName} p-6`}>
                  <div className="w-12 h-12 mb-4 rounded-full flex items-center justify-center bg-(--course)/20">
                    <Icon className="w-6 h-6 text-(--course)" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
                  <p className="text-white/80">{description}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title={t("courseIncludes")}>
            <div className={`${cardClassName} p-8`}>
              <ul className="grid md:grid-cols-2 gap-4">
                {features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 mt-0.5 shrink-0 text-(--course)" />
                    <span className="text-white/90">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <Section title={t("courseCurriculum")}>
            <div className="space-y-4">
              {curriculum.map(({ title, lessons }, index) => (
                <div
                  key={title}
                  className={`${cardClassName} p-6 flex items-center justify-between`}
                >
                  <div>
                    <p className="text-sm font-semibold mb-1 text-(--course)">
                      {t("module", { n: index + 1 })}
                    </p>
                    <h3 className="text-xl font-bold text-white">{title}</h3>
                  </div>
                  <span className="text-white/60 text-sm">
                    {t("lessons", { count: lessons })}
                  </span>
                </div>
              ))}
            </div>
          </Section>

          <div className="bg-gradient-to-br from-(--course)/20 to-transparent rounded-xl p-8 border border-(--course)/30 text-center space-y-6">
            <h2 className="text-3xl font-bold text-white">{finalCta.title}</h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              {finalCta.description}
            </p>
            <Button
              size="lg"
              className="text-lg font-bold text-white px-12 py-6 bg-(--course)"
              {...calProps}
            >
              {finalCta.button}
            </Button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
