"use client";

import { useSyncExternalStore } from "react";

/**
 * Device-capability tiers.
 *
 * `deviceLite()` answers one question: should this device skip the animated
 * WebGL layers and keep the cheap static compositions? It is a coarse score
 * over the signals browsers actually expose - viewport, cores, memory, data
 * saving - so a capable phone keeps its motion while a mid-range one degrades
 * gracefully. Missing signals count as capable.
 *
 * The same tier drives the scrub-timeline simplification in the home sections:
 * on a lite device the pinned timelines collapse to their static final states.
 *
 * Reads `window`/`navigator`, so call it from an effect or an event handler,
 * never during render on the server. In components, prefer `useDeviceLite()`,
 * which re-evaluates on resize.
 */

/** Score at or above which a device is treated as lite. */
const LITE_THRESHOLD = 3;

/** Reduced motion is the strongest signal: no animated canvas, period. */
function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * The capability score. Higher is weaker:
 * - small viewport (phone, then small phone),
 * - few CPU cores or little memory,
 * - data-saver mode (the user asked for less).
 *
 * DPR is deliberately not scored: every VEYRA canvas is DPR-clamped to 2
 * (`DPR_RANGE`), so a 3x phone screen costs the same fill rate as a 2x one.
 * Scoring it would push every flagship phone into lite for no saving.
 */
function capabilityScore(): number {
  let score = 0;

  const width = window.innerWidth;
  if (width < 768) score += 1;
  if (width < 480) score += 1;

  const cores = navigator.hardwareConcurrency;
  if (typeof cores === "number" && cores > 0) {
    if (cores <= 2) score += 3;
    else if (cores <= 4) score += 1;
  }

  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  if (typeof memory === "number") {
    if (memory <= 2) score += 3;
    else if (memory <= 4) score += 1;
  }

  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  if (connection?.saveData) score += 3;
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-data: reduce)").matches
  ) {
    score += 3;
  }

  return score;
}

/** Whether this device sits below the motion-capable threshold. */
export function deviceLite(): boolean {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return true;
  return capabilityScore() >= LITE_THRESHOLD;
}

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

function getSnapshot() {
  return deviceLite();
}

function getServerSnapshot() {
  return false;
}

/**
 * `deviceLite()` as a reactive value: `false` during SSR and hydration, then
 * the real tier, re-evaluated when the viewport changes.
 */
export function useDeviceLite(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
