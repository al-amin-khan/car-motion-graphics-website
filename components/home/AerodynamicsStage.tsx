"use client";

import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { useRef, useState } from "react";
import type { ImageRef, Spec } from "@/content/models/types";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { ScrollTrigger, gsap, registerGsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

const DRAW_ORDER = ["body", "glass", "wheels", "details"] as const;
type DrawGroup = (typeof DRAW_ORDER)[number];

/** Timeline layout, in seconds: when each group starts and how it draws. */
const DRAW_START: Record<DrawGroup, number> = {
  body: 0,
  glass: 0.18,
  wheels: 0.36,
  details: 0.58,
};
const DRAW_STEP = 0.045;
const DRAW_DURATION = 0.55;

interface Callout {
  index: string;
  label: string;
  fact: string;
  /** Where the annotation sits over the drawing on md+ screens. */
  place: string;
  /** Timeline second at which it fades in. */
  appear: number;
}

function buildCallouts(drag?: Spec): Callout[] {
  return [
    {
      index: "A",
      label: "Silhouette",
      fact: "One line, nose to tail, interrupted only by the wheels.",
      place: "md:left-[3%] md:bottom-full",
      appear: 0.34,
    },
    {
      index: "B",
      label: "Drag coefficient",
      fact: drag
        ? `${drag.value} ${drag.unit ?? "Cd"}`
        : "The shape of letting air pass.",
      place: "md:right-[3%] md:bottom-full md:text-right",
      appear: 0.6,
    },
    {
      index: "C",
      label: "Underbody",
      fact: "A sealed floor, so the air leaves without a sound.",
      place: "md:left-[38%] md:top-full",
      appear: 0.86,
    },
  ];
}

/**
 * The pinned drawing stage. The technical profile is inlined markup, so the
 * scroll timeline can stroke it: every `[data-draw]` path starts fully
 * dashed-off and draws on in group order (body, glass, wheels, details), the
 * callouts fade in as their part completes, and a champagne rule tracks the
 * whole sequence. Only stroke-dashoffset, opacity and transform animate.
 *
 * Reduced motion: no pin, no scrub - the drawing is complete and every
 * annotation is visible in its static layout.
 */
export function AerodynamicsStage({
  profile,
  photograph,
  drag,
}: {
  profile: string;
  photograph: ImageRef;
  drag?: Spec;
}) {
  registerGsap();

  const section = useRef<HTMLDivElement>(null);
  const profileEl = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const calloutEls = useRef<Array<HTMLDivElement | null>>([]);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  const [failed, setFailed] = useState(false);
  /** No pin, no scrub: the drawing is simply complete. */
  const staticMode = reducedMotion || lite;
  const annotations = buildCallouts(drag);

  useGSAP(
    () => {
      if (reducedMotion) return;
      // Lite devices skip the pinned draw: the profile stays in its final,
      // fully inked state and every callout visible - the same composition
      // reduced motion gets.
      if (lite || deviceLite()) return;

      const root = profileEl.current;
      const sectionEl = section.current;
      if (!root || !sectionEl) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: "top top",
          end: "+=155%",
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
        },
      });

      for (const group of DRAW_ORDER) {
        const paths = Array.from(
          root.querySelectorAll<SVGGeometryElement>(`[data-draw="${group}"]`),
        );
        paths.forEach((path, index) => {
          const length = path.getTotalLength();
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
          timeline.to(
            path,
            { strokeDashoffset: 0, ease: "none", duration: DRAW_DURATION },
            DRAW_START[group] + index * DRAW_STEP,
          );
        });
      }

      annotations.forEach((annotation, index) => {
        const el = calloutEls.current[index];
        if (!el) return;
        timeline.fromTo(
          el,
          { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration: 0.3, ease: "expo.out" },
          annotation.appear,
        );
      });

      const develop = timeline.duration();
      timeline.fromTo(
        "[data-finish]",
        { clipPath: "inset(0 100% 0 0)" },
        { clipPath: "inset(0 0% 0 0)", ease: "power2.inOut", duration: 0.9 },
        develop,
      );

      if (progress.current) {
        timeline.to(
          progress.current,
          { scaleX: 1, ease: "none", duration: timeline.duration() },
          0,
        );
      }

      document.fonts.ready.then(() => ScrollTrigger.refresh());
    },
    {
      scope: section,
      dependencies: [reducedMotion, lite],
      revertOnUpdate: true,
    },
  );

  return (
    <div
      ref={section}
      data-aerodynamics-stage=""
      className={
        staticMode
          ? "relative py-14 md:py-20"
          : "relative flex h-svh flex-col justify-center overflow-hidden"
      }
    >
      <figure className="relative mx-auto w-full max-w-[min(1400px,145vh)] px-6 md:my-20 md:px-12">
        <div className="relative aspect-[1200/420] w-full">
          <div
            ref={profileEl}
            data-profile=""
            className="absolute inset-0 text-porcelain [&_svg]:h-full [&_svg]:w-full"
            // The profile is our own static file, inlined so GSAP can stroke
            // its paths; no user input ever reaches this string.
            dangerouslySetInnerHTML={{ __html: profile }}
          />
          {/* Match the SVG's translate(53 -98) scale(.68) inside 1200 × 420.
              The drawing remains underneath even if the photograph fails. */}
          {!staticMode && (
            <div
              data-finish=""
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: "inset(0 100% 0 0)" }}
            >
              {!failed && (
                <Image
                  {...photograph}
                  alt={photograph.alt}
                  sizes="(max-width: 1400px) 91vw, 1240px"
                  className="absolute left-[4.4167%] top-[-23.3333%] w-[90.6667%] max-w-none"
                  style={{
                    maskImage:
                      "linear-gradient(transparent 16%, black 28%, black 75%, transparent 84%), linear-gradient(90deg, transparent, black 5%, black 95%, transparent)",
                    maskComposite: "intersect",
                  }}
                  onError={() => setFailed(true)}
                />
              )}
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-6 sm:grid sm:grid-cols-3 md:absolute md:inset-0 md:mt-0 md:block">
          {annotations.map((annotation, index) => (
            <div
              key={annotation.index}
              ref={(el) => {
                calloutEls.current[index] = el;
              }}
              data-callout=""
              className={["max-w-[16rem]", "md:absolute", annotation.place]
                .filter(Boolean)
                .join(" ")}
            >
              <p className="flex items-baseline gap-2">
                <span className="text-[0.5625rem] tabular-nums tracking-[0.2em] text-champagne">
                  {annotation.index}
                </span>
                <span className="text-[0.625rem] uppercase tracking-[0.28em] text-porcelain">
                  {annotation.label}
                </span>
              </p>
              <p className="mt-2 text-[0.6875rem] leading-relaxed text-mist">
                {annotation.fact}
              </p>
            </div>
          ))}
        </div>
      </figure>

      {staticMode ? null : (
        <div className="mx-auto mt-10 flex w-full max-w-[1400px] items-center gap-6 px-6 md:mt-3 md:px-12">
          <div className="relative h-px flex-1 overflow-hidden bg-graphite">
            <div
              ref={progress}
              className="absolute inset-0 origin-left scale-x-0 bg-champagne"
            />
          </div>
          <p className="text-[0.625rem] uppercase tracking-[0.3em] text-mist">
            Scroll
          </p>
        </div>
      )}
    </div>
  );
}
