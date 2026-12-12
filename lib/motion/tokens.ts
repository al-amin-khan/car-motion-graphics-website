/**
 * Motion tokens - the single source of truth for timing and easing.
 *
 * Mirrored as CSS custom properties in `app/globals.css` (`@theme`), so
 * TypeScript motion code (GSAP, Framer Motion) and CSS transitions share
 * one vocabulary. Durations are in milliseconds.
 *
 * Weighty luxury motion: long ease-outs, no bounce, no elastic.
 */
export const duration = {
  fast: 160,
  base: 320,
  slow: 640,
  cinematic: 1200,
} as const;

export const ease = {
  outExpo: "cubic-bezier(0.16, 1, 0.3, 1)",
  inOutQuint: "cubic-bezier(0.83, 0, 0.17, 1)",
} as const;

export type DurationToken = keyof typeof duration;
export type EaseToken = keyof typeof ease;
