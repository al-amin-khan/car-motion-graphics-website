"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HandoffView } from "@/components/motion/CarHandoff";
import type { CarModel } from "@/content/models";

const SEGMENT_LABEL: Record<CarModel["segment"], string> = {
  hypercar: "Hypercar",
  sedan: "Sedan",
  suv: "SUV",
  gt: "Grand Tourer",
};

function formatPrice(price: number) {
  return `$${price.toLocaleString("en-US")}`;
}

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0 text-champagne transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-expo)] group-hover:translate-x-1 group-focus-within:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
    >
      <path
        d="M4 12h15m-5-5 5 5-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

/**
 * One model in the index: the hero plate over the editorial caption.
 *
 * The page stays a server component; this card is its client island - the
 * failed-image fallback and the hover media choreography live here. Motion is
 * composite-only (image scale, arrow translate) and collapses to the static
 * state under reduced motion.
 */
export function ModelCard({
  model,
  index,
}: {
  model: CarModel;
  index: number;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <>
      <div className="relative overflow-hidden border border-graphite/60 bg-ink transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] group-hover:border-champagne/40">
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          {/* The atmosphere the car sits in: always present, so a missing
              image can never collapse the plate. */}
          <div aria-hidden="true" className="absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_85%,rgba(200,180,140,0.14),transparent_70%)]" />
            <div className="absolute inset-x-[14%] bottom-[30%] h-px bg-gradient-to-r from-transparent via-champagne/40 to-transparent" />
          </div>

          {failed ? (
            // The declared image is missing: the alt copy stays readable in
            // the plate instead of vanishing with a broken <img>.
            <p className="absolute inset-x-6 bottom-6 text-[0.625rem] leading-relaxed tracking-[0.08em] text-mist/80">
              {model.hero.alt}
            </p>
          ) : (
            <HandoffView name={`car-${model.slug}`}>
              <Image
                data-model-media=""
                data-handoff-source={model.slug}
                src={model.hero.src}
                alt={model.hero.alt}
                width={model.hero.width}
                height={model.hero.height}
                preload={index === 0}
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 55vw, 900px"
                className="h-full w-full object-cover transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out-expo)] group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                onError={() => setFailed(true)}
              />
            </HandoffView>
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent"
          />
        </div>
      </div>

      <div className="mt-6 flex items-start justify-between gap-6 border-t border-graphite/60 pt-6">
        <div className="min-w-0">
          <p className="flex items-center gap-3 text-[0.625rem] uppercase tracking-[0.3em] text-mist">
            <span className="tabular-nums text-champagne">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span aria-hidden="true" className="h-px w-6 bg-champagne/40" />
            {SEGMENT_LABEL[model.segment]}
          </p>

          <h2 className="mt-3 text-3xl font-light tracking-tight text-porcelain md:text-4xl">
            {/* The heading is the link; its ::after stretches the hit area
                over the whole card. The accessible name stays short and
                matches the visible label. */}
            <Link
              href={`/models/${model.slug}`}
              data-model-link=""
              data-handoff={model.slug}
              aria-label={`${model.name}, ${SEGMENT_LABEL[model.segment]}`}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              {model.name}
            </Link>
          </h2>

          <p className="mt-2 max-w-md font-serif text-lg italic leading-snug text-mist">
            {model.tagline}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-5 text-right">
          <p className="text-[0.625rem] uppercase tracking-[0.25em] text-mist">
            From
            <span className="mt-1 block text-sm normal-case tracking-normal tabular-nums text-porcelain">
              {formatPrice(model.priceFrom)}
            </span>
          </p>
          <Arrow />
        </div>
      </div>
    </>
  );
}
