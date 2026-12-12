"use client";

import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { MaskText } from "@/components/motion/MaskText";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { LightSweep } from "@/components/webgl/LightSweep";
import type { CarModel } from "@/content/models";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { ScrollTrigger, gsap, registerGsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

const SEGMENT_LABEL: Record<CarModel["segment"], string> = {
  hypercar: "Hypercar",
  sedan: "Sedan",
  suv: "SUV",
  gt: "Grand Tourer",
};

/**
 * The Arrival - beat 2 of the home choreography. The first car arrives in
 * darkness: a light sweep (WebGL), then the media plate wipes in, the headline
 * unmasks line by line. Pinned for one extra viewport: the plate settles lower,
 * the headline parallaxes out, the floor light intensifies.
 *
 * With no generated imagery yet (ADR 0006) the plate is designed around the
 * atmosphere, the serif model ghost and the alt text: a declared image that
 * fails to load leaves the composition - and the alt copy - intact.
 *
 * Reduced motion: no pin, no scroll timeline, no entrance - every line is in
 * its final, readable state and the section flows naturally.
 */
export function Arrival({ model }: { model: CarModel }) {
  registerGsap();

  const section = useRef<HTMLElement>(null);
  const meta = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const headline = useRef<HTMLDivElement>(null);
  const floorLight = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLParagraphElement>(null);
  const sweepProgress = useRef(0);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  const [heroFailed, setHeroFailed] = useState(false);

  useGSAP(
    () => {
      if (reducedMotion) return;

      // Entrance, timed to the boot curtain: the plate wipes out of darkness.
      const entrance = gsap.timeline({ delay: 0.85 });
      entrance
        .fromTo(
          plate.current,
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 1.4, ease: "expo.out" },
        )
        .from(
          meta.current,
          { autoAlpha: 0, y: 14, duration: 0.9, ease: "expo.out" },
          0.2,
        )
        .from(cue.current, { autoAlpha: 0, duration: 0.8, ease: "power2.out" }, 0.9);

      // Lite devices keep the entrance but skip the pinned scrub: the pin is
      // the most expensive scroll work on the page and the hero still reads
      // as designed without it (the same trade reduced motion makes).
      if (lite || deviceLite()) return;

      // The pinned two-viewport arrival. Only children of the pinned section
      // are animated - never the pinned element itself.
      const pin = gsap.timeline({
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "+=100%",
          pin: true,
          scrub: true,
          onUpdate: (self) => {
            sweepProgress.current = self.progress;
          },
        },
      });

      pin
        .to(plate.current, { scale: 1.06, yPercent: 5, duration: 1, ease: "none" }, 0)
        .to(headline.current, { yPercent: -30, autoAlpha: 0, duration: 1, ease: "none" }, 0)
        .to(floorLight.current, { scaleY: 1.15, opacity: 1, duration: 1, ease: "none" }, 0);

      // Pin measurements made before the webfonts settle are wrong by a line.
      document.fonts.ready.then(() => ScrollTrigger.refresh());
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
      data-arrival=""
      className="relative overflow-hidden bg-obsidian"
    >
      <LightSweep progressRef={sweepProgress} className="absolute inset-0" />

      <div
        ref={floorLight}
        aria-hidden="true"
        data-floor-light=""
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70vh] origin-bottom bg-[radial-gradient(ellipse_60%_70%_at_50%_100%,rgba(200,180,140,0.22),rgba(200,180,140,0.06)_45%,transparent_70%)] opacity-60"
      />

      <div
        className={[
          "relative z-10 mx-auto flex w-full max-w-[1600px] flex-col px-6 md:px-12",
          reducedMotion
            ? "gap-8 py-10"
            : "h-svh justify-between pb-[clamp(1rem,4svh,3.5rem)] pt-[clamp(4rem,14svh,6rem)]",
        ].join(" ")}
      >
        <div
          ref={meta}
          className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3"
        >
          <SectionLabel index="01">The Arrival</SectionLabel>
          <p className="text-[0.6875rem] uppercase tracking-[0.3em] text-mist">
            {model.name} / {SEGMENT_LABEL[model.segment]}
          </p>
        </div>

        <div
          className={[
            "flex flex-1 items-center justify-center",
            reducedMotion ? "py-2" : "py-[clamp(0.5rem,3svh,2rem)]",
          ].join(" ")}
        >
          <div
            ref={plate}
            data-hero-media=""
            className={[
              "relative aspect-[16/9] overflow-hidden border border-graphite/60 bg-ink/40",
              reducedMotion
                ? "w-[min(92vw,880px,44svh)]"
                : "w-[min(92vw,880px,48svh)]",
            ].join(" ")}
          >
            {/* The atmosphere the car would sit in: always present, so a
                missing image can never collapse the plate. */}
            <div aria-hidden="true" className="absolute inset-0">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_78%,rgba(200,180,140,0.18),transparent_65%)]" />
              <div className="absolute inset-x-[12%] bottom-[22%] h-px bg-gradient-to-r from-transparent via-champagne/50 to-transparent" />
              <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-serif text-[clamp(3rem,9vw,8rem)] italic leading-none text-champagne/[0.07]">
                {model.name}
              </p>
            </div>

            {heroFailed ? (
              // The declared image is missing: the alt copy stays readable in
              // the plate instead of vanishing with a broken <img>.
              <p className="absolute inset-x-6 bottom-4 text-[0.625rem] leading-relaxed tracking-[0.08em] text-mist/80">
                {model.hero.alt}
              </p>
            ) : (
              <Image
                src={model.hero.src}
                alt={model.hero.alt}
                fill
                preload
                fetchPriority="high"
                sizes="(max-width: 768px) 92vw, 880px"
                className="object-cover"
                onError={() => setHeroFailed(true)}
              />
            )}
          </div>
        </div>

        <div ref={headline} className="max-w-5xl">
          <MaskText
            as="h1"
            lines={["Silence,", "in motion."]}
            delay={0.95}
            className="text-[clamp(2.75rem,min(8vw,12svh),9rem)] font-light leading-[0.92] tracking-[-0.03em] text-porcelain"
          />
          <div className="mt-[clamp(0.75rem,2svh,1.5rem)] flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <p className="font-serif text-xl italic leading-snug text-mist md:text-2xl">
              {model.tagline}
            </p>
            <p
              ref={cue}
              className="flex items-center gap-3 text-[0.625rem] uppercase tracking-[0.35em] text-mist"
            >
              <span aria-hidden="true" className="h-px w-10 bg-champagne/50" />
              Scroll
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
