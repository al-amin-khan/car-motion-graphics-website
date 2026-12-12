"use client";

import { useGSAP } from "@gsap/react";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { MaskText } from "@/components/motion/MaskText";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useDeviceLite } from "@/lib/motion/device";
import { ScrollTrigger, registerGsap } from "@/lib/motion/gsap";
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
 * motion or on lite devices: a warm floor glow, one soft diagonal band and a
 * scatter of frozen light streaks. Deterministic, so SSR and the client agree.
 */
const STATIC_FIELD =
  "radial-gradient(ellipse 65% 55% at 50% 60%, rgba(200,180,140,0.12), transparent 72%), linear-gradient(115deg, transparent 35%, rgba(232,220,194,0.05) 50%, transparent 65%)";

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

  return Array.from({ length: count }, () => ({
    x: random() * 88,
    y: 4 + random() * 92,
    length: 3 + random() * 16,
    opacity: 0.12 + random() * 0.4,
  }));
}

const STREAKS = seededStreaks(20);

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
          <line
            key={index}
            x1={streak.x}
            y1={streak.y}
            x2={streak.x + streak.length}
            y2={streak.y}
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
      if (reducedMotion) return;

      // Only the section's passage through the viewport drives the field.
      // getVelocity() is px/s; the particles read it through the ref and
      // integrate it themselves, so no React state is touched per frame.
      ScrollTrigger.create({
        trigger: section.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          velocity.current = self.getVelocity();
        },
      });
    },
    { scope: section, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <section
      ref={section}
      data-light-field=""
      className="relative overflow-hidden border-t border-graphite/40 bg-obsidian"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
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
          <p className="mt-6 font-serif text-xl italic leading-snug text-mist md:text-2xl">
            The field keeps pace.
          </p>
        </div>
      </div>
    </section>
  );
}
