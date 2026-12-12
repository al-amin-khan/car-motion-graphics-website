"use client";

import { useGSAP } from "@gsap/react";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { MaskText } from "@/components/motion/MaskText";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useNearViewport } from "@/lib/motion/useNearViewport";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * The Light Field's WebGL layer is its own chunk: the Three.js payload is
 * fetched only when the section approaches the viewport (never on first load,
 * never on lite devices or under reduced motion - they keep the static field).
 */
const LightFieldCanvas = dynamic(
  () => import("./LightFieldCanvas").then((module) => module.LightFieldCanvas),
  { ssr: false },
);

/**
 * The static composition under the canvas - and the whole field under reduced
 * motion or on lite devices. The two fans of light meet at the same
 * vanishing point as the moving particles in LightFieldCanvas.
 */
const STATIC_FIELD =
  "radial-gradient(ellipse 55% 22% at 36% 42%, rgba(200,180,140,0.22), transparent 72%)";

/** A tiny deterministic LCG: stable across server render, client and HMR. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function seededStreaks(count: number) {
  const random = seededRandom(13);
  return Array.from({ length: count }, () => {
    const lane = random() - 0.5;
    const offset = lane * 3;
    return {
      path: `M0 ${52 + lane * 26} Q18 42 36 ${42 + offset} Q68 42 100 ${32 + lane * 85}`,
      opacity: 0.06 + random() * 0.32,
    };
  });
}

const STREAKS = seededStreaks(48);

function StaticField() {
  return (
    <div
      data-static-light-field=""
      className="absolute inset-0"
      style={{ background: STATIC_FIELD }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        {STREAKS.map((streak, index) => (
          <path
            key={index}
            d={streak.path}
            fill="none"
            stroke="#e8dcc2"
            strokeOpacity={streak.opacity}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </div>
  );
}

/**
 * The Light Field - beat 8 of the home choreography, the WebGL "marvel"
 * moment: abstract particles as light streaks crossing the viewport,
 * accelerating with the scroll velocity (and settling when it stops). No car
 * geometry - this is light, not a car.
 *
 * Mounted through `CanvasHost`, so the canvas is lazy, DPR-clamped and
 * disposed on unmount; under reduced motion or on lite devices no canvas
 * mounts at all and the static composition carries the section. The section
 * never pins: there is no dead scroll space in any motion mode.
 */
export function LightField() {
  registerGsap();

  const section = useRef<HTMLElement>(null);
  const velocity = useRef(0);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  const near = useNearViewport(section);

  useGSAP(
    () => {
      if (!near || reducedMotion || lite || deviceLite()) return;

      // Only the section's passage through the viewport drives the field.
      // getVelocity() is px/s; the particles read it through the ref and
      // integrate it themselves, so no React state is touched per frame.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            onUpdate: (self) => {
              velocity.current = self.getVelocity();
            },
          },
        })
        .fromTo(
          "[data-light-ribbon]",
          { scaleY: 0.09 },
          { scaleY: 1, duration: 0.46, ease: "power2.inOut" },
          0,
        )
        .to(
          "[data-light-ribbon]",
          { scaleY: 0.14, opacity: 0, duration: 0.44, ease: "power2.inOut" },
          0.56,
        );
    },
    {
      scope: section,
      dependencies: [near, reducedMotion, lite],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={section}
      data-light-field=""
      className="relative overflow-hidden border-t border-graphite/40 bg-obsidian"
    >
      <div
        aria-hidden="true"
        data-light-ribbon=""
        className="pointer-events-none absolute inset-0 origin-[36%_42%] overflow-hidden"
      >
        <StaticField />
        {near && !reducedMotion && !lite ? (
          <LightFieldCanvas velocityRef={velocity} />
        ) : null}
      </div>

      <div className="relative z-10 mx-auto flex min-h-svh w-full max-w-[1600px] flex-col justify-between px-6 py-[clamp(3rem,10vh,6rem)] md:px-12">
        <SectionLabel index="07">The Light Field</SectionLabel>

        <div className="max-w-4xl">
          <MaskText
            as="h2"
            trigger="scroll"
            lines={["Speed,", "without mass."]}
            className="text-[clamp(2.75rem,min(8vw,12svh),8.5rem)] font-light leading-[0.92] tracking-[-0.03em] text-porcelain"
          />
        </div>
      </div>
    </section>
  );
}
