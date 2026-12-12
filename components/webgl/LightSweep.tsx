"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type RefObject } from "react";
import { useDeviceLite } from "@/lib/motion/device";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * The Arrival's WebGL light, loaded on scroll intent.
 *
 * The sweep only has something to show once the hero is being scrubbed, so
 * the Three.js canvas is armed by the first scroll - the static gradient
 * below it is the complete frame until then. That keeps the Three.js chunk
 * out of the initial page load entirely (the spec's "Three.js lazy chunk"),
 * while the first wheel, touch or key scroll mounts it before the pin moves.
 *
 * Under reduced motion, or on a lite device, the static light is the whole
 * experience and the chunk is never fetched.
 */

const LightSweepCanvas = dynamic(
  () => import("./LightSweepCanvas").then((module) => module.LightSweepCanvas),
  { ssr: false },
);

/** Events that mean "the user is about to scrub the hero". */
const SCROLL_INTENT = ["scroll", "wheel", "touchmove", "keydown"] as const;

/**
 * Static light for reduced motion (and the base tone under the canvas): a
 * soft diagonal champagne band, the same gesture as the shader without WebGL.
 */
const STATIC_LIGHT =
  "radial-gradient(ellipse 60% 55% at 50% 82%, rgba(200,180,140,0.14), transparent 70%), linear-gradient(118deg, transparent 36%, rgba(232,220,194,0.08) 50%, transparent 64%)";

export interface LightSweepProps {
  /** Scroll progress (0..1) that drives the sweep. */
  progressRef: RefObject<number>;
  className?: string;
}

export function LightSweep({ progressRef, className }: LightSweepProps) {
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (reducedMotion || lite) return;

    const arm = () => setArmed(true);
    for (const type of SCROLL_INTENT) {
      window.addEventListener(type, arm, { once: true, passive: true });
    }
    return () => {
      for (const type of SCROLL_INTENT) {
        window.removeEventListener(type, arm);
      }
    };
  }, [reducedMotion, lite]);

  return (
    <div
      aria-hidden="true"
      data-light-sweep=""
      className={["pointer-events-none overflow-hidden", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        data-static-light=""
        className="absolute inset-0"
        style={{ background: STATIC_LIGHT }}
      />
      {armed && !reducedMotion && !lite ? (
        <LightSweepCanvas progressRef={progressRef} />
      ) : null}
    </div>
  );
}
