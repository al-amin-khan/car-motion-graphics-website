"use client";

import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { CarModel } from "@/content/models";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useNearViewport } from "@/lib/motion/useNearViewport";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * The interior slot of the content model. CONTENT.md's inventory names the
 * interior gallery image `gallery-interior-*`; every model declares one.
 */
function interiorOf(model: CarModel) {
  return model.gallery.find((image) => image.src.includes("/gallery-interior"));
}

/**
 * Fallback for a failed interior photograph. A canopy sweep, dashboard horizon, one
 * curved display, the wheel and two seatbacks. Purely decorative; the alt
 * copy beside it carries the information.
 */
function CabinStudy() {
  return (
    <svg
      viewBox="0 0 800 450"
      aria-hidden="true"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full text-porcelain"
    >
      <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M -40 440 C 120 140 680 140 840 440" strokeOpacity="0.28" />
        <path d="M 40 296 C 220 280 580 280 760 296" strokeOpacity="0.4" />
        <path
          d="M 430 288 C 480 276 540 276 590 288 L 586 320 C 536 308 484 308 434 320 Z"
          strokeOpacity="0.3"
        />
        <path
          d="M 190 330 C 190 294 310 294 310 330 C 310 366 190 366 190 330"
          strokeOpacity="0.35"
        />
        <path d="M 190 330 H 310" strokeOpacity="0.22" />
        <path
          d="M 108 450 C 112 392 128 360 162 352 C 194 360 208 392 212 450"
          strokeOpacity="0.26"
        />
        <path
          d="M 588 450 C 592 392 608 360 642 352 C 674 360 688 392 692 450"
          strokeOpacity="0.26"
        />
        <path d="M 16 450 C 26 402 22 362 4 330" strokeOpacity="0.2" />
        <path d="M 784 450 C 774 402 778 362 796 330" strokeOpacity="0.2" />
      </g>
      <path
        d="M 70 306 C 240 292 560 292 730 306"
        stroke="#c8b48c"
        strokeOpacity="0.5"
        strokeWidth="1"
        strokeDasharray="2 8"
      />
    </svg>
  );
}

/**
 * The Cabin - beat 6 of the home choreography.
 *
 * A depth-layered interior plate revealed by a scrubbed clip-path opening:
 * the foreground (blurred wordmark ghost and edge vignette) moves against the
 * mid layer (the interior image slot over the cabin study) while the light
 * layer sweeps across. The dashboard light opens into the full cabin.
 *
 * Motion discipline: clip-path, transform and opacity only. Reduced motion:
 * the plate is open and still, every layer at its final state.
 */
export function Cabin({ model }: { model: CarModel }) {
  registerGsap();

  const plate = useRef<HTMLDivElement>(null);
  const mid = useRef<HTMLDivElement>(null);
  const foreground = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const shaft = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  const near = useNearViewport(plate);
  const [imageFailed, setImageFailed] = useState(false);
  const interior = interiorOf(model);

  useGSAP(
    () => {
      if (!near || reducedMotion) return;
      // Lite devices skip the scrubbed layer parallax: the plate is open and
      // every layer is in its final state - the same composition reduced
      // motion gets, without the continuous clip/scale/translate work.
      if (lite || deviceLite()) return;
      if (!plate.current) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: plate.current,
          start: "top 85%",
          end: "center 47%",
          scrub: true,
        },
      });

      timeline
        .fromTo(
          plate.current,
          { clipPath: "inset(44% 28% 53% 28%)" },
          {
            clipPath: "inset(36% 0% 43% 0%)",
            ease: "power2.out",
            duration: 0.28,
          },
          0,
        )
        .to(
          plate.current,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            duration: 0.62,
          },
          0.28,
        )
        .fromTo(
          mid.current,
          { scale: 1.2, transformOrigin: "50% 44%" },
          { scale: 1, ease: "none", duration: 1 },
          0,
        )
        .fromTo(
          foreground.current,
          { yPercent: 10 },
          { yPercent: -6, ease: "none", duration: 1 },
          0,
        )
        .fromTo(
          light.current,
          { opacity: 0.4, xPercent: -10 },
          { opacity: 1, xPercent: 0, ease: "none", duration: 1 },
          0,
        )
        .fromTo(
          shaft.current,
          { xPercent: -180 },
          { xPercent: 390, ease: "none", duration: 1 },
          0,
        )
        .fromTo(
          caption.current,
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.25, ease: "expo.out" },
          0.6,
        );
    },
    {
      scope: plate,
      dependencies: [near, reducedMotion, lite],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      data-cabin=""
      className="relative overflow-hidden border-t border-graphite/40 bg-ink"
    >
      <div className="py-[clamp(5rem,14vh,9rem)]">
        <header className="mx-auto flex w-full max-w-[1600px] flex-wrap items-end justify-between gap-x-12 gap-y-8 px-6 md:px-12">
          <div>
            <SectionLabel index="05">The Cabin</SectionLabel>
            <h2 className="mt-6 max-w-3xl text-[clamp(2.5rem,6vw,5.5rem)] font-light leading-[0.95] tracking-[-0.03em] text-porcelain">
              A quiet room at speed.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-mist">
            Two seats, low and far apart, under one sweep of glass. The cabin is
            a room first and a cockpit second.
          </p>
        </header>

        <figure className="mt-14 md:mt-20">
          <div
            ref={plate}
            data-cabin-plate=""
            className="relative aspect-[4/5] max-h-[92svh] w-full overflow-hidden bg-ink sm:aspect-video"
          >
            {/* Mid layer: the interior image slot over the cabin study. */}
            <div ref={mid} data-cabin-mid="" className="absolute inset-0">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_8%,rgba(200,180,140,0.16),transparent_65%)]"
              />
              <CabinStudy />
              {interior && !imageFailed ? (
                <Image
                  src={interior.src}
                  alt={interior.alt}
                  fill
                  sizes="(max-width: 639px) 200vw, 100vw"
                  className="object-cover object-[18%_center] sm:object-center"
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <p className="absolute inset-x-6 bottom-5 max-w-lg text-[0.625rem] leading-relaxed tracking-[0.08em] text-mist/80 md:inset-x-8 md:bottom-7">
                  {interior?.alt ??
                    `${model.name} cabin: two seats, one curved display, warm veneer.`}
                </p>
              )}
            </div>

            {/* Light layer: the warm gradient and one moving shaft. */}
            <div
              ref={light}
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_30%_15%,rgba(232,220,194,0.2),transparent_70%)]"
            />
            <div
              ref={shaft}
              aria-hidden="true"
              className="absolute -inset-y-1/4 left-[16%] w-[24%] -skew-x-12 bg-gradient-to-r from-transparent via-glow/[0.07] to-transparent"
            />

            {/* Foreground: the blurred brand ghost and the edge vignette. */}
            <div
              ref={foreground}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[12%]"
            >
              <Wordmark className="absolute -bottom-[12%] left-1/2 w-[54%] -translate-x-1/2 text-porcelain/[0.05] blur-[6px]" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_90%_at_50%_50%,transparent_40%,rgba(10,11,13,0.85)_100%)]" />
            </div>

            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-6 bg-linear-to-b from-obsidian/80 to-transparent px-6 pb-12 pt-5 text-[0.625rem] uppercase tracking-[0.3em] text-mist md:px-8 md:pt-7">
              <span className="tabular-nums text-champagne">05</span>
              <span>Interior</span>
            </div>
          </div>

          <figcaption
            ref={caption}
            className="mx-auto mt-6 flex max-w-[1600px] flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-6 text-[0.625rem] uppercase tracking-[0.3em] text-mist md:px-12"
          >
            <span>{model.name} / Cabin</span>
            <span className="text-champagne">Driver’s view</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
