"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { workshopPosters } from "@/data/workshop-posters";
import { Link } from "@/i18n/navigation";

const STORAGE_KEY = "tour-popup-seen";
const ANIMATION_MS = 500;

type PosterState = "hidden" | "entering" | "open" | "closing";

export default function TourPopup() {
  const t = useTranslations("shared.tourPopup");
  const tWorkshops = useTranslations("workshops");
  const [mounted, setMounted] = useState(false);
  const [posterState, setPosterState] = useState<PosterState>("hidden");
  const [activePosterIndex, setActivePosterIndex] = useState(0);

  useEffect(() => {
    setMounted(true);
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {} // Storage can be blocked by browser settings
    const showTimer = setTimeout(() => setPosterState("entering"), 200);
    return () => clearTimeout(showTimer);
  }, []);

  useEffect(() => {
    if (posterState !== "entering") return;
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => setPosterState("open"));
    });
    return () => cancelAnimationFrame(raf);
  }, [posterState]);

  const dismiss = () => {
    if (posterState === "closing" || posterState === "hidden") return;
    setPosterState("closing");
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
    setTimeout(() => setPosterState("hidden"), ANIMATION_MS);
  };

  const step = (delta: number) =>
    setActivePosterIndex(
      (index) =>
        (index + delta + workshopPosters.length) % workshopPosters.length,
    );

  if (!mounted) return null;

  const isCollapsed = posterState === "hidden";
  const isOpen = posterState === "open";
  const activePoster = workshopPosters[activePosterIndex];

  return (
    <>
      {isCollapsed && (
        <button
          type="button"
          onClick={() => setPosterState("entering")}
          aria-label={t("openAria")}
          className="fixed bottom-6 left-6 z-50 w-16 h-24 rounded-md overflow-hidden border-2 border-accent shadow-[0_4px_20px_rgba(0,0,0,0.5),0_0_20px_var(--color-accent-glow),0_0_40px_var(--color-primary-glow)] hover:scale-110 transition-transform cursor-pointer animate-in fade-in zoom-in-50 duration-300"
        >
          <Image
            src={activePoster.src}
            alt=""
            width={160}
            height={240}
            className="w-full h-full object-cover"
          />
        </button>
      )}

      {!isCollapsed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-1 pointer-events-none">
          <button
            type="button"
            aria-label={t("close")}
            className={`absolute inset-0 bg-black/60 backdrop-blur-sm cursor-default transition-opacity duration-500 ${
              isOpen ? "opacity-100 pointer-events-auto" : "opacity-0"
            }`}
            onClick={dismiss}
          />

          <div
            className="relative h-[98vh] pointer-events-auto transition-all ease-out will-change-[transform,opacity]"
            style={{
              transform: isOpen
                ? "translate(0, 0) scale(1)"
                : "translate(calc(-50vw + 56px), calc(50vh - 72px)) scale(0.065)",
              opacity: isOpen ? 1 : 0,
              transitionDuration: `${ANIMATION_MS}ms`,
            }}
          >
            <button
              type="button"
              onClick={dismiss}
              aria-label={t("closePopup")}
              className="absolute top-3 right-3 z-10 w-9 h-9 flex items-center justify-center rounded-full text-lighter bg-black/70 hover:bg-black/90 border border-white/20 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {[
              { label: t("previous"), side: "left-3", delta: -1, Icon: ChevronLeft },
              { label: t("next"), side: "right-3", delta: 1, Icon: ChevronRight },
            ].map(({ label, side, delta, Icon }) => (
              <button
                key={side}
                type="button"
                onClick={() => step(delta)}
                aria-label={label}
                className={`absolute ${side} top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-lighter transition-colors hover:bg-black/90 cursor-pointer`}
              >
                <Icon className="h-6 w-6" />
              </button>
            ))}
            <div className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-white/20 bg-black/70 px-3 py-1 text-xs font-semibold tracking-wide text-white">
              {activePosterIndex + 1} / {workshopPosters.length}
            </div>

            <Link href="/workshops" onClick={dismiss} className="block h-full">
              <Image
                src={activePoster.src}
                alt={tWorkshops(`posters.items.${activePoster.id}.alt`)}
                width={activePoster.width}
                height={activePoster.height}
                className="h-full w-auto object-contain"
                sizes="100vh"
                priority
              />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
