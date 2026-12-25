"use client";

import { ArrowLeft, Award, CalendarDays, Mail, MapPin, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import { Discord, Instagram, Linkedin } from "@/components/ui/brand-icons";
import { Button } from "@/components/ui/button";
import {
  type Teacher,
  teacherLocations,
  type Workshop,
  workshopLocations,
} from "@/data/map-locations";
import { Link } from "@/i18n/navigation";
import { MEDIA } from "@/lib/media";

// GeoJSON URL for world map
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const contactIcons = {
  discord: Discord,
  instagram: Instagram,
  linkedin: Linkedin,
  email: Mail,
};

const totalCertificates = teacherLocations.reduce(
  (sum, teacher) => sum + teacher.certificates.length,
  0,
);

/** A teacher or workshop pin; only one is hovered or selected at a time. */
type Place =
  { type: "teacher"; item: Teacher } | { type: "workshop"; item: Workshop };

const placeStyles = {
  teacher: {
    text: "text-accent",
    pin: "bg-accent",
    tooltip: "border-accent/30",
    modal: "from-dark border-accent/30",
    chip: "bg-accent/15 border-accent/25",
  },
  workshop: {
    text: "text-secondary",
    pin: "bg-secondary",
    tooltip: "border-secondary/40",
    modal: "from-secondary/15 via-dark border-secondary/40",
    chip: "bg-secondary/15 border-secondary/30",
  },
};

function firstName(fullName: string) {
  return fullName.replace(/^Dr\.\s+/, "").split(" ")[0];
}

function Tooltip({
  type,
  title,
  place,
  children,
}: {
  type: Place["type"];
  title: string;
  place: string;
  children: ReactNode;
}) {
  const styles = placeStyles[type];
  return (
    <div
      className={`absolute top-24 right-4 md:right-8 bg-background/90 backdrop-blur-sm rounded-lg p-4 border pointer-events-none z-50 max-w-xs shadow-xl animate-in fade-in zoom-in-95 duration-200 ${styles.tooltip}`}
    >
      <p className={`font-semibold text-lg ${styles.text}`}>{title}</p>
      <p className="text-lighter/90">{place}</p>
      <p className="text-lighter/60 text-sm mt-1">{children}</p>
    </div>
  );
}

function PlaceModal({
  type,
  closeLabel,
  onClose,
  portrait,
  children,
}: {
  type: Place["type"];
  closeLabel: string;
  onClose: () => void;
  portrait: ReactNode;
  children: ReactNode;
}) {
  const styles = placeStyles[type];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // showModal() keeps focus inside, closes on Escape, and close() hands focus
  // back to the pin that opened it.
  useEffect(() => {
    dialogRef.current?.showModal();
    closeButtonRef.current?.focus();
  }, []);
  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="fixed inset-0 z-50 m-0 h-full max-h-none w-full max-w-none flex items-center justify-center bg-transparent p-4 text-lighter backdrop:bg-transparent"
    >
      <button
        type="button"
        aria-label={closeLabel}
        tabIndex={-1}
        className="absolute inset-0 bg-background/60 backdrop-blur-sm"
        onClick={close}
      />
      <div
        className={`relative bg-linear-to-br to-background rounded-2xl p-6 md:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border shadow-2xl animate-in zoom-in-95 duration-200 ${styles.modal}`}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={close}
          aria-label={closeLabel}
          className="absolute top-4 right-4 text-lighter/60 hover:text-lighter transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        <div className="flex justify-center mb-6">
          <div className="relative">
            {portrait}
            <div
              className={`absolute -bottom-2 -right-2 rounded-full p-2 ${styles.pin}`}
            >
              <MapPin className="w-4 h-4 text-background" />
            </div>
          </div>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function DetailBox({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-lighter/5 rounded-lg p-4">
      <p className="text-lighter/50 text-sm mb-2">{label}</p>
      {children}
    </div>
  );
}

function Chips({ type, labels }: { type: Place["type"]; labels: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {labels.map((label) => (
        <li
          key={label}
          className={`text-xs font-medium text-lighter border rounded-full px-2.5 py-1 ${placeStyles[type].chip}`}
        >
          {label}
        </li>
      ))}
    </ul>
  );
}

function TeacherModal({
  teacher,
  onClose,
}: {
  teacher: Teacher;
  onClose: () => void;
}) {
  const t = useTranslations("map");
  return (
    <PlaceModal
      type="teacher"
      closeLabel={t("teacherModal.closeAria")}
      onClose={onClose}
      portrait={
        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-accent/50 bg-lighter/90">
          <Image
            src={teacher.avatar}
            alt={teacher.name}
            width={96}
            height={96}
            className="w-full h-full object-cover"
          />
        </div>
      }
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-lighter mb-1">{teacher.name}</h2>
        <p className="text-accent font-medium">
          {teacher.city}, {teacher.country}
        </p>
      </div>
      <div className="space-y-4">
        <DetailBox label={t("teacherModal.specialties")}>
          <Chips
            type="teacher"
            labels={teacher.specialties.map((id) => t(`specialties.${id}`))}
          />
        </DetailBox>

        <DetailBox label={t("teacherModal.certificates")}>
          <ul className="space-y-1.5">
            {teacher.certificates.map((cert) => {
              const label = t(`certificates.${cert}`);
              const isTeacherGamer = label.startsWith("Teacher-Gamer");
              return (
                <li
                  key={cert}
                  className="flex items-start gap-2 text-sm font-medium text-lighter"
                >
                  <Award
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isTeacherGamer ? "text-accent" : "text-primary"
                    }`}
                  />
                  <span className="flex-1">{label}</span>
                  {isTeacherGamer && (
                    <span className="shrink-0 text-[10px] uppercase tracking-wider font-bold bg-accent text-accent-foreground rounded-full px-2 py-0.5">
                      {t("teacherModal.tgBadge")}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </DetailBox>
      </div>
      <div className="mt-6">
        <p className="text-lighter/50 text-sm mb-3 text-center">
          {t("teacherModal.connectWith", {
            name: firstName(teacher.name),
          })}
        </p>
        <ul className="flex items-center justify-center gap-3 flex-wrap">
          {teacher.contactLinks.map((link) => {
            const label = t(`contactLabels.${link.type}`);
            const Icon = contactIcons[link.type];
            const isEmail = link.type === "email";
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  target={isEmail ? undefined : "_blank"}
                  rel={isEmail ? undefined : "noopener noreferrer"}
                  aria-label={
                    isEmail
                      ? t("teacherModal.emailAria", {
                          name: teacher.name,
                        })
                      : t("teacherModal.profileAria", {
                          name: teacher.name,
                          platform: label,
                        })
                  }
                  title={label}
                  className="group flex items-center justify-center w-11 h-11 rounded-full bg-lighter/5 border border-lighter/10 text-lighter/80 hover:text-background hover:bg-accent hover:border-accent transition-colors"
                >
                  <Icon className="w-5 h-5" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </PlaceModal>
  );
}

function WorkshopModal({
  workshop,
  onClose,
}: {
  workshop: Workshop;
  onClose: () => void;
}) {
  const t = useTranslations("map");
  return (
    <PlaceModal
      type="workshop"
      closeLabel={t("workshopModal.closeAria")}
      onClose={onClose}
      portrait={
        <div className="flex h-24 w-24 rotate-3 items-center justify-center rounded-2xl border-4 border-secondary/50 bg-secondary/15 shadow-[0_0_28px_rgba(255,159,67,0.22)]">
          <CalendarDays className="h-11 w-11 text-secondary" />
        </div>
      }
    >
      <div className="text-center mb-6">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-secondary">
          {t(`workshops.${workshop.id}.statusLabel`)}
        </p>
        <h2 className="text-2xl font-bold text-lighter mb-1">
          {t(`workshops.${workshop.id}.title`)}
        </h2>
        <p className="text-secondary font-medium">
          {workshop.city}, {workshop.region}, {workshop.country}
        </p>
        <p className="mt-2 text-sm font-semibold text-lighter/80">
          {t(`workshops.${workshop.id}.dateLabel`)}
        </p>
      </div>

      <div className="space-y-4">
        <DetailBox label={t("workshopModal.details")}>
          <p className="text-sm leading-relaxed text-lighter/80">
            {t(`workshops.${workshop.id}.description`)}
          </p>
        </DetailBox>

        <DetailBox label={t("workshopModal.expect")}>
          <Chips
            type="workshop"
            labels={workshop.highlights.map((id) =>
              t(`workshops.${workshop.id}.highlights.${id}`),
            )}
          />
        </DetailBox>
      </div>

      <Button
        className="mt-6 w-full bg-secondary hover:bg-secondary/90 text-background font-semibold"
        asChild
      >
        <Link href="/workshops">{t("workshopModal.viewWorkshops")}</Link>
      </Button>
    </PlaceModal>
  );
}

export default function TeachersMapPage() {
  const t = useTranslations("map");
  const [selected, setSelected] = useState<Place | null>(null);
  const [hovered, setHovered] = useState<Place | null>(null);
  const [particles, setParticles] = useState<CSSProperties[]>([]);

  // Generate particles only on client to avoid hydration mismatch
  useEffect(() => {
    setParticles(
      Array.from({ length: 20 }, () => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 3}s`,
        animationDuration: `${2 + Math.random() * 3}s`,
      })),
    );
  }, []);

  const isActive = (item: Place["item"]) =>
    hovered?.item === item || selected?.item === item;

  const markerProps = (place: Place, label: string) => ({
    role: "button",
    tabIndex: 0,
    "aria-label": label,
    coordinates: place.item.coordinates,
    onMouseEnter: () => setHovered(place),
    onMouseLeave: () => setHovered(null),
    onFocus: (event: FocusEvent) => {
      if (event.currentTarget.matches(":focus-visible")) setHovered(place);
    },
    onBlur: () => setHovered(null),
    onClick: () => setSelected(place),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      setSelected(place);
    },
  });

  return (
    <main className="relative min-h-screen overflow-hidden text-lighter">
      {/* Background */}
      <div
        className="fixed inset-0 bg-cover bg-center -z-20"
        style={{ backgroundImage: `url('${MEDIA.backgrounds.courses}')` }}
      />
      <div className="fixed inset-0 bg-linear-to-b from-black/85 via-black/75 to-black/90 -z-10" />

      {/* Full Screen Map Layer */}
      <div className="fixed inset-0 z-0">
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            scale: 140,
            center: [0, 20],
          }}
          style={{ width: "100%", height: "100%" }}
        >
          <ZoomableGroup>
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    tabIndex={-1}
                    fill="var(--color-dark)"
                    stroke="var(--color-medium)"
                    strokeWidth={0.5}
                    className="map-geography"
                  />
                ))
              }
            </Geographies>

            {/* Teacher Markers */}
            {teacherLocations.map((teacher) => (
              <Marker
                key={teacher.id}
                {...markerProps(
                  { type: "teacher", item: teacher },
                  `${teacher.name}, ${teacher.city}`,
                )}
              >
                <g
                  transform="translate(-12, -24)"
                  style={{ cursor: "pointer" }}
                >
                  {/* Pulse animation ring */}
                  <circle
                    cx="12"
                    cy="20"
                    r="8"
                    fill="none"
                    stroke="var(--color-accent)"
                    strokeWidth="2"
                    opacity="0.4"
                    className="animate-ping"
                    style={{ transformOrigin: "12px 20px" }}
                  />
                  {/* Main pin */}
                  <path
                    d="M12 0C7.58 0 4 3.58 4 8c0 5.5 8 16 8 16s8-10.5 8-16c0-4.42-3.58-8-8-8z"
                    fill={
                      isActive(teacher)
                        ? "var(--color-accent)"
                        : "var(--color-accent-dark)"
                    }
                    stroke="var(--color-background)"
                    strokeWidth="1"
                  />
                  {/* Inner circle */}
                  <circle cx="12" cy="8" r="3" fill="var(--color-white)" />
                </g>
              </Marker>
            ))}

            {/* Workshop Markers */}
            {workshopLocations.map((workshop) => (
              <Marker
                key={workshop.id}
                {...markerProps(
                  { type: "workshop", item: workshop },
                  `${t(`workshops.${workshop.id}.title`)}, ${workshop.city}`,
                )}
              >
                <g
                  transform="translate(-14, -30)"
                  style={{ cursor: "pointer" }}
                >
                  <circle
                    cx="14"
                    cy="22"
                    r="10"
                    fill="none"
                    stroke="var(--color-secondary)"
                    strokeWidth="2"
                    opacity="0.45"
                    className="animate-ping"
                    style={{ transformOrigin: "14px 22px" }}
                  />
                  <path
                    d="M14 0 26 8v14L14 30 2 22V8z"
                    fill={
                      isActive(workshop)
                        ? "var(--color-secondary)"
                        : "var(--color-primary-light)"
                    }
                    stroke="var(--color-background)"
                    strokeWidth="1"
                  />
                  <rect
                    x="8"
                    y="8"
                    width="12"
                    height="12"
                    rx="2"
                    fill="var(--color-background)"
                    opacity="0.9"
                  />
                  <path
                    d="M10 12h8M11 6v4M17 6v4M11 15h2M15 15h2"
                    fill="none"
                    stroke="var(--color-white)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.4"
                  />
                </g>
              </Marker>
            ))}
          </ZoomableGroup>
        </ComposableMap>

        {hovered?.type === "teacher" && !selected && (
          <Tooltip
            type="teacher"
            title={hovered.item.name}
            place={`${hovered.item.city}, ${hovered.item.country}`}
          >
            {hovered.item.specialties
              .slice(0, 2)
              .map((id) => t(`specialties.${id}`))
              .join(" • ")}
            {hovered.item.specialties.length > 2 &&
              ` ${t("tooltip.more", { n: hovered.item.specialties.length - 2 })}`}
          </Tooltip>
        )}
        {hovered?.type === "workshop" && !selected && (
          <Tooltip
            type="workshop"
            title={t(`workshops.${hovered.item.id}.title`)}
            place={`${hovered.item.city}, ${hovered.item.region}`}
          >
            {t(`workshops.${hovered.item.id}.dateLabel`)}
          </Tooltip>
        )}

        {/* Map Legend */}
        <div className="absolute bottom-4 right-4 bg-background/80 backdrop-blur-sm rounded-lg p-3 border border-lighter/10 z-10 hidden md:block">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-accent animate-pulse" />
              <span className="text-lighter/70 text-xs">
                {t("legend.teacher")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rotate-45 rounded-sm bg-secondary animate-pulse" />
              <span className="text-lighter/70 text-xs">
                {t("legend.workshop")}
              </span>
            </div>
          </div>
          <p className="text-lighter/50 text-xs mt-1">{t("legend.hint")}</p>
        </div>
      </div>

      {/* Animated background particles (on top of map for depth) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-1">
        {particles.map((style) => (
          <div
            key={`${style.left} ${style.top}`}
            className="absolute w-1 h-1 bg-accent/30 rounded-full animate-pulse"
            style={style}
          />
        ))}
      </div>

      {/* Floating UI Layer */}
      <div className="fixed inset-0 pointer-events-none z-10 p-4 md:p-6">
        {/* Header - Top Left */}
        <div className="absolute top-4 left-4 md:top-6 md:left-6 pointer-events-auto">
          <Link
            href="/home"
            className="inline-flex items-center gap-2 text-lighter/80 hover:text-lighter transition-colors bg-background/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/5 hover:bg-background/40"
          >
            <ArrowLeft className="w-5 h-5" />
            {t("backToHome")}
          </Link>
        </div>

        {/* Title & Stats - Bottom Left Sidebar Card */}
        <div className="absolute bottom-24 left-0 w-full max-w-[250px] pointer-events-none px-4 md:bottom-8 md:px-6">
          <div className="bg-background/80 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-left pointer-events-auto shadow-2xl">
            <h1 className="text-xl font-bold text-lighter mb-3 leading-tight">
              {t.rich("title", {
                accent: (chunks) => (
                  <span className="block text-accent text-2xl">{chunks}</span>
                ),
              })}
            </h1>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10">
              <div>
                <p className="text-lighter/60 text-[10px] uppercase tracking-wider mb-0.5">
                  {t("stats.teachers")}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-bold text-accent">
                    {teacherLocations.length}
                  </span>
                  <MapPin className="w-3.5 h-3.5 text-accent/70" />
                </div>
              </div>

              <div>
                <p className="text-lighter/60 text-[10px] uppercase tracking-wider mb-0.5">
                  {t("stats.certificates")}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-bold text-accent">
                    {totalCertificates}
                  </span>
                  <Award className="w-3.5 h-3.5 text-accent/70" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer CTA - Bottom Center (Compact) */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-md px-4 pointer-events-none">
          <div className="bg-background/90 backdrop-blur-md rounded-xl p-4 border border-accent/20 shadow-2xl flex items-center justify-between gap-4 pointer-events-auto">
            <div className="text-left">
              <h3 className="text-base font-bold text-lighter">
                {t("cta.title")}
              </h3>
              <p className="text-xs text-lighter/70">{t("cta.subtitle")}</p>
            </div>
            <Button
              size="sm"
              className="bg-accent hover:bg-accent-light text-background font-semibold shrink-0"
              asChild
            >
              <Link href="/home#courses-section">{t("cta.button")}</Link>
            </Button>
          </div>
        </div>
      </div>

      {selected?.type === "teacher" && (
        <TeacherModal
          teacher={selected.item}
          onClose={() => setSelected(null)}
        />
      )}
      {selected?.type === "workshop" && (
        <WorkshopModal
          workshop={selected.item}
          onClose={() => setSelected(null)}
        />
      )}
    </main>
  );
}
