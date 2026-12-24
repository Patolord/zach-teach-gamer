"use client";

import { useTranslations } from "next-intl";
import { calProps, useCalEmbed } from "./cal-config";

export default function CalendarModal() {
  const t = useTranslations("home.calendar");
  useCalEmbed();

  return (
    <button
      type="button"
      {...calProps}
      className="bg-yellow-500 text-black px-4 py-2 rounded-md text-center w-full"
    >
      {t("modalButton")}
    </button>
  );
}
