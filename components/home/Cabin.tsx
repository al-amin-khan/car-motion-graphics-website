"use client";

import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { CarModel } from "@/content/models";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * The interior slot of the content model. CONTENT.md's inventory names the
 * interior gallery image `gallery-interior-*`; every model declares one.
 */
function interiorOf(model: CarModel) {
  return model.gallery.find((image) => image.src.includes("/gallery-interior"));
}

/**
 * The cabin study - line art standing in for the interior photograph while
 * imagery is blocked (ADR 0006): a canopy sweep, the dashboard horizon, one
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
 * layer sweeps across. With the interior photograph blocked (ADR 0006), the
 * mid slot is the line-art study plus the declared alt copy - the architecture
 * is real, the media degrades.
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
  const [imageFailed, setImageFailed] = useState(false);
  const interior = interiorOf(model);

  useGSAP(
    () => {
      if (reducedMotion) return;
      // Lite devices skip the scrubbed layer parallax: the plate is open and
      // every layer is in its final state - the same composition reduced
      // motion gets, without the continuous clip/scale/translate work.
      if (lite || deviceLite()) return;
      if (!plate.current) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: plate.current,
          start: "top 85%",
          end: "center 45%",
          scrub: 1,
        },
      });

      timeline
        .fromTo(
          plate.current,
          { clipPath: "inset(18% 12% 18% 12%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "none", duration: 1 },
          0,
        )
        .fromTo(
          mid.current,
          { scale: 1.14 },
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
          { xPercent: -30 },
          { xPercent: 20, ease: "none", duration: 1 },
          0,
        )
        .fromTo(
          caption.current,
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.25, ease: "expo.out" },
          0.6,
        );
    },
    { scope: plate, dependencies: [reducedMotion, lite], revertOnUpdate: true },
  );

  return (
    <section
      data-cabin=""
      className="relative overflow-hidden border-t border-graphite/40 bg-ink"
    >
      <div className="mx-auto w-full max-w-[1600px] px-6 py-[clamp(5rem,14vh,9rem)] md:px-12">
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
          <div>
            <SectionLabel index="05">The Cabin</SectionLabel>
            <h2 className="mt-6 max-w-3xl text-[clamp(2.5rem,6vw,5.5rem)] font-light leading-[0.95] tracking-[-0.03em] text-porcelain">
              A quiet room at speed.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-mist">
            Two seats, low and far apart, under one sweep of glass. The cabin
            is a room first and a cockpit second.
          </p>
        </header>

        <figure className="mt-14 md:mt-20">
          <div
            ref={plate}
            data-cabin-plate=""
            className="relative aspect-[16/9] overflow-hidden border border-graphite/60 bg-ink"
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
                  sizes="(max-width: 768px) 92vw, 1200px"
                  className="object-cover"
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
              className="pointer-events-none absolute inset-0"
            >
              <Wordmark className="absolute -bottom-[12%] left-1/2 w-[54%] -translate-x-1/2 text-porcelain/[0.05] blur-[6px]" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_90%_at_50%_50%,transparent_40%,rgba(10,11,13,0.85)_100%)]" />
            </div>

            <div className="pointer-events-none absolute inset-x-6 top-5 flex items-center justify-between gap-6 text-[0.625rem] uppercase tracking-[0.3em] text-mist md:inset-x-8 md:top-7">
              <span className="tabular-nums text-champagne">05</span>
              <span>Interior</span>
            </div>
          </div>

          <figcaption
            ref={caption}
            className="mt-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 text-[0.625rem] uppercase tracking-[0.3em] text-mist"
          >
            <span>{model.name} / Cabin</span>
            <span className="tabular-nums text-champagne">16:9</span>
          </figcaption>
        </figure>

        <p className="mt-16 max-w-xl font-serif text-2xl italic leading-snug text-porcelain md:mt-20 md:text-3xl">
          What remains was removed with care, not haste.
        </p>
      </div>
    </section>
  );
}
