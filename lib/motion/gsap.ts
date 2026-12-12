import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

/**
 * One-time GSAP setup: registers ScrollTrigger (and `useGSAP`) exactly once
 * and applies the house defaults - long expo ease-outs, 1s base duration.
 *
 * Mirrors the easing discipline in `lib/motion/tokens.ts`: expo/power outs
 * only, never back/elastic. Safe to call from any client module; plugin
 * registration only happens in the browser, so SSR stays quiet.
 */
export function registerGsap() {
  if (registered) return gsap;
  registered = true;

  gsap.defaults({ ease: "expo.out", duration: 1 });

  if (typeof window !== "undefined") {
    gsap.registerPlugin(useGSAP, ScrollTrigger);
  }

  return gsap;
}

export { gsap, ScrollTrigger };
