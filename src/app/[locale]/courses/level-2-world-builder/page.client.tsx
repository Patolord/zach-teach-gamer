"use client";

import { Award, Book, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import CoursePage from "@/components/courses/CoursePage";

const courseFeatures = [
  "worlds",
  "stories",
  "technology",
  "implement",
  "frameworks",
  "engagement",
  "crossCurricular",
  "certification",
] as const;

const whatYouWillLearn = [
  { id: "world", icon: Sparkles },
  { id: "story", icon: Book },
  { id: "certification", icon: Award },
] as const;

const curriculum = [
  { id: "foundations", lessons: 7 },
  { id: "creatures", lessons: 8 },
  { id: "magic", lessons: 9 },
  { id: "storyArc", lessons: 6 },
  { id: "implementation", lessons: 7 },
  { id: "project", lessons: 4 },
] as const;

export default function Level2WorldBuilderPage() {
  const tCourses = useTranslations("courses");
  const t = useTranslations("courses.level2.page");

  return (
    <CoursePage
      color="var(--color-course-level-2)"
      badgeIcon={Sparkles}
      badge={t("badge")}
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
        tags: ["level-2", "training"],
        columns: 1,
      }}
      prerequisite={t("prerequisite")}
      cta={{
        title: t("cta.title"),
        description: t("cta.description"),
        highlight: t("cta.projectBased"),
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
