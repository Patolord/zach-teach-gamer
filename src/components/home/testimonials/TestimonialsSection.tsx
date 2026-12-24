"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import SectionEdge from "@/components/ui/section-edge";
import ShinyText from "@/components/ui/shinytext";
import { MEDIA } from "@/lib/media";
import { pickRandomTestimonials } from "@/lib/testimonials";

type TextMarqueeItem = {
  id: number;
  kind: "text";
  text: string;
  handle: string;
};

type ImageMarqueeItem = {
  id: number;
  kind: "image";
  image: string;
};

type MarqueeItem = TextMarqueeItem | ImageMarqueeItem;

const IMAGE_CARDS: ImageMarqueeItem[] = [
  { id: 9001, kind: "image", image: MEDIA.testimonials.testimonial1 },
  { id: 9002, kind: "image", image: MEDIA.testimonials.testimonial2 },
  { id: 9003, kind: "image", image: MEDIA.testimonials.testimonial3 },
];

/** Two rows of random quotes with the photos woven in. */
function buildMarqueeRows(): [MarqueeItem[], MarqueeItem[]] {
  const quotes: TextMarqueeItem[] = pickRandomTestimonials(11, ["marquee"]).map(
    (item, index) => ({
      id: index + 1,
      kind: "text",
      text: item.quote,
      handle: item.author,
    }),
  );
  const [photo1, photo2, photo3] = IMAGE_CARDS;

  return [
    [...quotes.slice(0, 3), ...IMAGE_CARDS, ...quotes.slice(3, 7)],
    [...quotes.slice(7, 9), photo3, ...quotes.slice(9), photo2, photo1],
  ];
}

const cardShell =
  "shrink-0 w-[300px] min-h-[180px] sm:w-[340px] sm:min-h-[200px] rounded-2xl border-2 transition-transform duration-200 ease-in-out hover:-translate-y-1";

function TextCard({
  item,
  onReadMore,
}: {
  item: TextMarqueeItem;
  onReadMore: (item: TextMarqueeItem) => void;
}) {
  const t = useTranslations("home.testimonials");
  const MAX_LENGTH = 200;
  const needsTruncation = item.text.length > MAX_LENGTH;
  const displayText = needsTruncation
    ? `${item.text.slice(0, MAX_LENGTH)}...`
    : item.text;

  return (
    <button
      type="button"
      onClick={() => needsTruncation && onReadMore(item)}
      disabled={!needsTruncation}
      className={`${cardShell} cursor-pointer p-5 text-left backdrop-blur-sm disabled:cursor-default sm:p-6 bg-black/35 border-primary-light shadow-[0_4px_12px_var(--color-primary-glow)]`}
    >
      <p className="m-0 grow text-[0.95rem] leading-relaxed whitespace-normal text-lighter">
        {displayText}
        {needsTruncation ? (
          <span className="ml-2 font-semibold text-accent">
            {t("readMore")}
          </span>
        ) : null}
      </p>
      <p className="mt-4 text-sm font-medium text-lighter">{item.handle}</p>
    </button>
  );
}

function ImageCard({ item }: { item: ImageMarqueeItem }) {
  const t = useTranslations("home.testimonials");

  return (
    <div
      className={`${cardShell} relative overflow-hidden border-accent shadow-[0_4px_12px_var(--color-primary-glow)]`}
    >
      <Image
        src={item.image}
        alt={t("imageAlt")}
        fill
        className="object-cover"
        sizes="340px"
      />
    </div>
  );
}

function MarqueeRow({
  items,
  direction,
  speed,
  onReadMore,
}: {
  items: MarqueeItem[];
  direction: "left" | "right";
  speed: number;
  onReadMore: (item: TextMarqueeItem) => void;
}) {
  if (!items.length) return null;

  const track = [...items, ...items];

  return (
    <div className="w-full overflow-hidden py-1">
      <div
        className={`testimonial-marquee testimonial-marquee-${direction}`}
        style={{ animationDuration: `${speed}s` }}
      >
        {track.map((item, index) =>
          item.kind === "image" ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: the marquee track repeats each item, so the index distinguishes the copies
            <ImageCard key={`${item.id}-${index}`} item={item} />
          ) : (
            <TextCard
              // biome-ignore lint/suspicious/noArrayIndexKey: the marquee track repeats each item, so the index distinguishes the copies
              key={`${item.id}-${index}`}
              item={item}
              onReadMore={onReadMore}
            />
          ),
        )}
      </div>
    </div>
  );
}

export default function Testimonials() {
  const t = useTranslations("home.testimonials");
  const [modalItem, setModalItem] = useState<TextMarqueeItem | null>(null);
  const [[row1, row2], setRows] = useState<MarqueeItem[][]>([[], []]);

  // Pick on mount so the random choice never causes a hydration mismatch.
  useEffect(() => setRows(buildMarqueeRows()), []);

  return (
    <section
      id="testimonials-section"
      className="relative w-full overflow-x-hidden pt-28 pb-40"
    >
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${MEDIA.backgrounds.testimonials}')` }}
      />
      <div className="absolute inset-0 bg-background/40" />
      <SectionEdge side="top" className="z-10" />

      <div className="relative z-20 mx-auto max-w-7xl px-4">
        <div className="relative z-20 mb-12 text-center">
          <h3 className="text-4xl font-semibold tracking-tight text-accent">
            <ShinyText holdMs={0}>{t("title")}</ShinyText>
          </h3>
        </div>

        <div className="relative mx-auto w-full max-w-[1500px] overflow-hidden mask-[linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
          <div className="flex flex-col gap-5">
            <MarqueeRow
              items={row1}
              direction="left"
              speed={55}
              onReadMore={setModalItem}
            />
            <MarqueeRow
              items={row2}
              direction="right"
              speed={50}
              onReadMore={setModalItem}
            />
          </div>
        </div>
      </div>

      <SectionEdge side="bottom" className="z-10" />

      {modalItem ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={t("close")}
            className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm"
            onClick={() => setModalItem(null)}
          />
          <div className="relative w-full max-w-lg rounded-2xl border-2 p-8 backdrop-blur-md bg-background/95 border-accent shadow-[0_8px_40px_var(--color-accent-glow),0_0_60px_var(--color-primary-glow)]">
            <button
              type="button"
              onClick={() => setModalItem(null)}
              className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 text-lighter"
              aria-label={t("close")}
            >
              ×
            </button>
            <p className="text-base leading-relaxed whitespace-normal text-lighter">
              {modalItem.text}
            </p>
            <p className="mt-4 text-sm font-semibold text-accent">
              {modalItem.handle}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
