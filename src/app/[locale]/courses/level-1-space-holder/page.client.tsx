"use client";

import { Award, Book, Star, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import CoursePage from "@/components/courses/CoursePage";

const courseFeatures = [
  "outGame",
  "transition",
  "pilot",
  "certification",
  "planning",
  "behaviour",
  "assessment",
  "community",
] as const;

const whatYouWillLearn = [
  { id: "spaceHolding", icon: Users },
  { id: "sessions", icon: Book },
  { id: "certification", icon: Award },
] as const;

const curriculum = [
  { id: "characterDevelopment", lessons: 6 },
  { id: "rolePlaying", lessons: 8 },
  { id: "spaceHolding", lessons: 7 },
  { id: "pilot", lessons: 5 },
  { id: "certification", lessons: 4 },
] as const;

export default function Level1SpaceHolderPage() {
  const tCourses = useTranslations("courses");
  const t = useTranslations("courses.level1.page");

  return (
    <CoursePage
      color="var(--color-course-level-1)"
      badgeIcon={Star}
      badge={tCourses("badges.bestValue")}
      certification={tCourses("common.certificationCourse")}
      heading={t("heading")}
      lead={t("lead")}
      stats={[
        t("stats.duration"),
        tCourses("common.cohortBased"),
        t("stats.certification"),
      ]}
      testimonials={{
        title: t("testimonialsTitle"),
        tags: ["level-1", "training"],
      }}
      cta={{
        title: t("cta.title"),
        description: t("cta.description"),
        highlight: t("cta.includesCertification"),
      }}
      learn={whatYouWillLearn.map(({ id, icon }) => ({
        icon,
        title: t(`learn.${id}.title`),
        description: t(`learn.${id}.description`),
      }))}
      features={courseFeatures.map((id) => t(`features.${id}`))}
      curriculum={curriculum.map(({ id, lessons }) => ({
        title: t(`curriculum.${id}`),
        lessons,
      }))}
      finalCta={{
        title: t("finalCta.title"),
        description: t("finalCta.description"),
        button: t("finalCta.button"),
      }}
    />
  );
}
