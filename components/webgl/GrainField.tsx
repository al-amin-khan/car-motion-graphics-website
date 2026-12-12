"use client";

import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * Full-screen film grain over the whole site.
 *
 * Pure CSS: a turbulence tile on a slightly oversized fixed layer, shifted at
 * film rate (12 steps per second) with a compositor-only transform animation.
 * No WebGL, no canvas, no RAF - the grain costs one cached tile and a GPU
 * transform, works on lite devices that skip WebGL, and is visible from the
 * first paint. Under reduced motion the layer is static (the media query stops
 * the animation); the grain itself stays, per the spec's "static grain".
 *
 * The overlay never captures pointer events. Mounted once in the root layout.
 */

/** Peak opacity of the grain overlay - barely-there film grain. */
const GRAIN_OPACITY = 0.06;

/**
 * The turbulence tile: fractal noise, desaturated, stitched so it repeats
 * seamlessly. A data URI so it costs no request.
 */
const GRAIN_TILE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

export function GrainField({ className }: { className?: string }) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      data-grain-field=""
      className={[
        "pointer-events-none fixed inset-0 z-30 overflow-hidden",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        data-grain-layer=""
        data-static-grain={reducedMotion ? "" : undefined}
        aria-hidden="true"
        className="grain-layer absolute -inset-8"
        style={{ backgroundImage: GRAIN_TILE, opacity: GRAIN_OPACITY }}
      />
    </div>
  );
}
