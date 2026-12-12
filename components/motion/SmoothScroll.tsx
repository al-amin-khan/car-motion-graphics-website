"use client";

import gsap from "gsap";
import Lenis from "lenis";
import { useEffect } from "react";
import {
  REDUCED_MOTION_QUERY,
  useReducedMotion,
} from "@/lib/motion/useReducedMotion";

/**
 * Smooth scroll (Lenis) driven by the GSAP ticker, so the whole site runs
 * on a single requestAnimationFrame loop. Mounted once in the root layout;
 * renders nothing.
 *
 * Under reduced motion Lenis is never created - the page scrolls natively.
 * The direct media-query check covers the hydration tick, before the
 * provider's value has settled.
 */
export function SmoothScroll() {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (
      reducedMotion ||
      (typeof window.matchMedia === "function" &&
        window.matchMedia(REDUCED_MOTION_QUERY).matches)
    ) {
      return;
    }

    const lenis = new Lenis({ autoRaf: false });

    function update(time: number) {
      // GSAP ticks in seconds; Lenis wants milliseconds.
      lenis.raf(time * 1000);
    }

    gsap.ticker.add(update);
    // No lag smoothing: scrubbed animations must follow Lenis exactly.
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33); // restore GSAP's defaults
      lenis.destroy();
    };
  }, [reducedMotion]);

  return null;
}
