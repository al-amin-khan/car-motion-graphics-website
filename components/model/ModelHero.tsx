"use client";

import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { useRef, useState } from "react";
import {
  HandoffView,
  handoffTargetName,
  hasPendingHandoff,
} from "@/components/motion/CarHandoff";
import { MaskText } from "@/components/motion/MaskText";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Stat } from "@/components/ui/Stat";
import type { CarModel } from "@/content/models";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

const SEGMENT_LABEL: Record<CarModel["segment"], string> = {
  hypercar: "Hypercar",
  sedan: "Sedan",
  suv: "SUV",
  gt: "Grand Tourer",
};

function formatPrice(price: number) {
  return `$${price.toLocaleString("en-US")}`;
}

/**
 * The model hero: the car plate, the name set huge, the segment and
 * price-from line, the thesis, and the four-value key spec strip.
 *
 * The page stays a server component; this is its first client island. The
 * entrance wipes the plate in and unmasks the name, then the plate parallaxes
 * gently against the scroll - transform and clip-path only. A hero that fails
 * to load leaves the atmosphere, the layout and the alt copy intact
 * (ADR 0006). Reduced motion: no entrance, no parallax, every line final.
 */
export function ModelHero({ model }: { model: CarModel }) {
  registerGsap();

  const section = useRef<HTMLElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  // Keyed by src, not a boolean: the route can switch models without
  // remounting, and a failure on one hero must not blank the next.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageFailed = failedSrc === model.hero.src;

  useGSAP(
    () => {
      if (reducedMotion) return;

      // A car handoff already carries the arrival: the hero must sit in its
      // final state when the traveling car lands, so skip the entrance wipe
      // (the parallax still runs).
      if (!hasPendingHandoff()) {
        const entrance = gsap.timeline();
        entrance
          .fromTo(
            plate.current,
            { clipPath: "inset(10% 6% 10% 6%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.out" },
            0,
          )
          .fromTo(
            image.current,
            { scale: 1.08 },
            { scale: 1, duration: 1.8, ease: "expo.out" },
            0,
          )
          .from(
            copy.current,
            { autoAlpha: 0, y: 18, duration: 1, ease: "expo.out" },
            0.35,
          );
      }

      // The plate lags behind the scroll: mass, not snapping. Lite devices
      // keep the entrance but skip this continuous scrub.
      if (lite || deviceLite()) return;

      gsap.to(image.current, {
        yPercent: 6,
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    {
      scope: section,
      dependencies: [reducedMotion, lite],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={section}
      data-model-hero=""
      className="relative overflow-hidden bg-obsidian"
    >
      <div
        ref={plate}
        data-model-hero-plate=""
        className="relative flex min-h-[76svh] flex-col justify-end overflow-hidden border-b border-graphite/40 md:min-h-[92svh]"
      >
        {/* The car plate. The media layer overscans its frame so the
            parallax never exposes an edge. */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            ref={image}
            data-model-hero-media=""
            className="absolute -inset-y-[6%] inset-x-0"
          >
            {/* The atmosphere the car sits in: always present, so a missing
                image can never collapse the hero. */}
            <div aria-hidden="true" className="absolute inset-0">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_78%,rgba(200,180,140,0.18),transparent_65%)]" />
              <div className="absolute inset-x-[12%] bottom-[26%] h-px bg-gradient-to-r from-transparent via-champagne/40 to-transparent" />
            </div>

            {imageFailed ? (
              // The declared image is missing: the alt copy stays readable in
              // the plate instead of vanishing with a broken <img>.
              <p className="absolute inset-x-6 bottom-6 max-w-lg text-[0.625rem] leading-relaxed tracking-[0.08em] text-mist/80 md:inset-x-12">
                {model.hero.alt}
              </p>
            ) : (
              <HandoffView name={handoffTargetName(model.slug)}>
                <Image
                  data-handoff-target={model.slug}
                  data-handoff-image={model.hero.src}
                  src={model.hero.src}
                  alt={model.hero.alt}
                  fill
                  preload
                  sizes="100vw"
                  className="object-cover"
                  onError={() => setFailedSrc(model.hero.src)}
                />
              </HandoffView>
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/10"
            />
          </div>
        </div>

        <div
          ref={copy}
          className="relative z-10 mx-auto w-full max-w-[1600px] px-6 pb-10 pt-40 md:px-12 md:pb-14 md:pt-48"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
            <SectionLabel index="01">
              {SEGMENT_LABEL[model.segment]}
            </SectionLabel>
            <p className="text-[0.625rem] uppercase tracking-[0.3em] text-mist">
              <span className="tabular-nums text-champagne">
                {String(model.order).padStart(2, "0")}
              </span>{" "}
              / 04
            </p>
          </div>

          <MaskText
            as="h1"
            lines={[model.name]}
            delay={0.35}
            className="mt-8 text-[clamp(3.5rem,13vw,12rem)] font-light uppercase leading-[0.85] tracking-[-0.03em] text-porcelain md:mt-10"
          />

          <div className="mt-8 flex flex-col gap-8 md:mt-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="font-serif text-xl italic leading-snug text-mist md:text-2xl">
                {model.tagline}
              </p>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-mist">
                {model.thesis}
              </p>
            </div>

            <p
              data-model-price=""
              className="shrink-0 text-[0.625rem] uppercase tracking-[0.3em] text-mist md:text-right"
            >
              From{" "}
              <span className="mt-1 block text-lg normal-case tracking-normal tabular-nums text-porcelain">
                {formatPrice(model.priceFrom)}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* The key spec strip - the four values that define the car at a glance. */}
      <div className="mx-auto w-full max-w-[1600px] px-6 md:px-12">
        <ul data-model-key-specs="" className="grid grid-cols-2 md:grid-cols-4">
          {model.keySpecs.map((spec) => (
            <li
              key={spec.label}
              className="border-b border-graphite/50 py-7 md:border-b-0 md:border-l md:border-graphite/50 md:px-8 md:first:border-l-0 md:first:pl-0 md:last:pr-0"
            >
              <Stat value={spec.value} unit={spec.unit} label={spec.label} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
