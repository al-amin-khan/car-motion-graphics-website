import type { ReactNode } from "react";
import type { CarSegment } from "@/content/models";
import {
  lightFormSpine,
  segmentGeometry,
  wheelAnchors,
} from "@/lib/configurator/geometry";

/** The authored geometry already fits this stage: x in [-3,3], y in [-2,2]. */
const VIEW_BOX = "-3 -2 6 4";

/** Line weight in viewBox units - a hairline at any rendered size. */
const LINE_WEIGHT = 0.02;

export interface LightFormFallbackProps {
  segment: CarSegment;
  tint: string;
  className?: string;
}

/**
 * The light-form study as a deterministic, always-available SVG. The R3F
 * scene draws the same silhouette in 3D; this is its static twin for reduced
 * motion, lite devices and WebGL failure. Pure server-rendered markup: no
 * canvas, no client code, no animation - the caller owns layout via
 * `className`, and the decorative graphic stays out of the accessibility tree.
 */
export function LightFormFallback({
  segment,
  tint,
  className,
}: LightFormFallbackProps): ReactNode {
  // Projection is the identity on the first two coordinates: Task 1 authored
  // the spine and wheel centres in viewBox units, so no scaling is needed and
  // the lateral (z) component is simply discarded.
  const points = lightFormSpine(segment)
    .map(([x, y]) => `${x},${y}`)
    .join(" ");
  const { wheelRadius } = segmentGeometry(segment);
  const wheels = wheelAnchors(segment);

  return (
    <svg
      viewBox={VIEW_BOX}
      aria-hidden="true"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <polyline
        points={points}
        stroke={tint}
        strokeWidth={LINE_WEIGHT}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {wheels.map(([x, y], index) => (
        <circle
          key={index}
          cx={x}
          cy={y}
          r={wheelRadius}
          stroke={tint}
          strokeWidth={LINE_WEIGHT}
        />
      ))}
    </svg>
  );
}
