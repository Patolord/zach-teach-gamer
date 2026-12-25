"use client";

import { useTranslations } from "next-intl";
import SectionEdge from "@/components/ui/section-edge";
import ShinyText from "@/components/ui/shinytext";
import { homeCourseCards } from "@/data/course-themes";
import { Link } from "@/i18n/navigation";
import { MEDIA } from "@/lib/media";
import EletricCard from "./EletricCard";

export default function CoursesSection() {
  const t = useTranslations("home.courses");
  const tCourses = useTranslations("courses");

  return (
    <section
      id="courses-section"
      className="relative w-full min-h-screen flex items-center justify-center bg-cover bg-center py-40"
      style={{ backgroundImage: `url('${MEDIA.backgrounds.courses}')` }}
    >
      <div className="absolute inset-0 bg-background/40" />
      <SectionEdge side="top" />

      <div className="container mx-auto px-8 relative z-10">
        <div data-animate className="text-center mb-16">
          <h2 className="text-4xl font-semibold tracking-tight mb-4 text-center inline-block">
            <ShinyText>{t("title")}</ShinyText>
          </h2>
          <p className="text-base md:text-lg leading-relaxed max-w-3xl mx-auto mt-4 text-lighter">
            {t("description")}
          </p>
        </div>
        <div
          data-animate-stagger
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto"
        >
          {homeCourseCards.map(({ id, ...course }) => (
            <EletricCard
              key={id}
              title={tCourses(`${id}.title`)}
              description={tCourses(`${id}.description`)}
              {...course}
            />
          ))}
        </div>

        {/* Workshops banner */}
        <div className="max-w-7xl mx-auto mt-12">
          <Link
            href="/workshops"
            className="group relative block w-full rounded-2xl p-[2px] overflow-hidden motion-reduce:animate-none! transition-all duration-500 hover:scale-[1.01]"
            style={{
              background:
                "linear-gradient(135deg, var(--color-accent), var(--color-secondary), var(--color-accent-light), var(--color-primary-light), var(--color-accent))",
              backgroundSize: "300% 300%",
              animation: "shimmer 4s ease-in-out infinite",
            }}
          >
            <div className="relative w-full rounded-2xl px-4 sm:px-8 py-6 flex items-center justify-center backdrop-blur-sm text-center bg-background/85">
              <span className="text-base sm:text-lg md:text-xl font-bold tracking-tight text-balance text-lighter">
                {t("workshopsBanner")}
              </span>
            </div>
          </Link>
        </div>
      </div>

      <SectionEdge side="bottom" />
    </section>
  );
}
