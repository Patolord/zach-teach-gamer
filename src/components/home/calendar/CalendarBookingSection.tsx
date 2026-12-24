"use client";

import { useTranslations } from "next-intl";
import SectionEdge from "@/components/ui/section-edge";
import ShinyText from "@/components/ui/shinytext";
import { MEDIA } from "@/lib/media";
import Calendar from "./Calendar";
import CalendarModal from "./CalendarModal";

export default function CalendarBookingSection() {
  const t = useTranslations("home.calendar");

  return (
    <section
      id="calendar-section"
      className="relative bg-cover bg-center"
      style={{ backgroundImage: `url('${MEDIA.backgrounds.calendar}')` }}
    >
      <div className="absolute inset-0 bg-background/40" />
      <SectionEdge side="top" className="z-20" />

      <div
        data-animate
        className="py-30 px-16 bg-no-repeat bg-backdrop-none space-y-4 relative z-20"
      >
        <h2 className="text-3xl text-center font-pirata-one pb-8">
          <ShinyText>{t("title")}</ShinyText>
        </h2>
        <p className="text-xl text-center font-amarante text-lighter">
          {t("subtitle")}
        </p>

        <div className="hidden lg:block">
          <Calendar />
        </div>
        <div className="lg:hidden justify-center max-w-sm mx-auto">
          <CalendarModal />
        </div>
      </div>

      <SectionEdge side="bottom" className="z-20" />
    </section>
  );
}
