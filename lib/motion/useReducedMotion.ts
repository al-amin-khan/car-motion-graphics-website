"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

/** The media query that decides whether motion is allowed at all. */
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * `null` when no provider is mounted, so the hook can fall back to the
 * media query directly instead of assuming motion is allowed.
 */
export const ReducedMotionContext = createContext<boolean | null>(null);

function canMatchMedia() {
  return (
    typeof window !== "undefined" && typeof window.matchMedia === "function"
  );
}

function subscribe(onChange: () => void) {
  if (!canMatchMedia()) return () => {};
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getSnapshot() {
  return canMatchMedia()
    ? window.matchMedia(REDUCED_MOTION_QUERY).matches
    : false;
}

function getServerSnapshot() {
  return false;
}

/**
 * Subscribes to `prefers-reduced-motion` directly - no provider required.
 */
export function useMediaReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Whether motion should collapse to static final states.
 *
 * Reads the nearest `<ReducedMotionProvider>` when there is one and falls
 * back to the live media query otherwise. Returns `false` during SSR and
 * hydration, then settles to the real preference without a mismatch.
 */
export function useReducedMotion(): boolean {
  const fromProvider = useContext(ReducedMotionContext);
  const fromMediaQuery = useMediaReducedMotion();
  return fromProvider ?? fromMediaQuery;
}
