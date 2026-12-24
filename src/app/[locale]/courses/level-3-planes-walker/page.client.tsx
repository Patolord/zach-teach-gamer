"use client";

import { Award, GraduationCap, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import CoursePage from "@/components/courses/CoursePage";

const courseFeatures = [
  "standards",
  "policy",
  "buyIn",
  "crossCurricular",
  "assessment",
  "scale",
  "mentor",
  "certification",
] as const;

const whatYouWillLearn = [
  { id: "standards", icon: GraduationCap },
  { id: "scaling", icon: Users },
  { id: "certification", icon: Award },
] as const;

const curriculum = [
  { id: "standards", lessons: 6 },
  { id: "campaignDesign", lessons: 8 },
  { id: "support", lessons: 5 },
  { id: "assessment", lessons: 7 },
  { id: "scaling", lessons: 9 },
  { id: "mentoring", lessons: 6 },
  { id: "capstone", lessons: 5 },
] as const;

export default function Level3PlanesWalkerPage() {
  const tCourses = useTranslations("courses");
  const t = useTranslations("courses.level3.page");

  return (
    <CoursePage
      color="var(--color-course-level-3)"
      badgeIcon={GraduationCap}
      badge={t("badge")}
      certification={t("masterCertification")}
      heading={tCourses("level3.title")}
      lead={t("lead")}
      stats={[t("stats.duration"), t("stats.format"), t("masterCertification")]}
      testimonials={{
        title: t("testimonialsTitle"),
        tags: ["level-3", "training", "educator"],
      }}
      prerequisite={t("prerequisite")}
      cta={{
        title: t("cta.title"),
        description: t("cta.description"),
        highlight: t("cta.mentorship"),
        highlightIcon: GraduationCap,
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
