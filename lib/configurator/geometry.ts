import type { CarSegment } from "@/content/models";

/** A point in light-form space: x along the car, y up, z across the track. */
type Point3 = readonly [number, number, number];

export interface SegmentGeometry {
  length: number;
  height: number;
  apexX: number;
  wheelRadius: number;
  wheelSpacing: number;
}

const GEOMETRY: Record<CarSegment, SegmentGeometry> = {
  hypercar: {
    length: 5,
    height: 1.12,
    apexX: 0.42,
    wheelRadius: 0.34,
    wheelSpacing: 2.9,
  },
  sedan: {
    length: 5.3,
    height: 1.48,
    apexX: 0.5,
    wheelRadius: 0.36,
    wheelSpacing: 3.1,
  },
  suv: {
    length: 5.1,
    height: 1.78,
    apexX: 0.55,
    wheelRadius: 0.39,
    wheelSpacing: 3,
  },
  gt: {
    length: 4.9,
    height: 1.32,
    apexX: 0.46,
    wheelRadius: 0.36,
    wheelSpacing: 2.85,
  },
};

/** The spine's vertical profile and lateral sway, applied at every x fraction. */
const SPINE_Y_FRACTIONS = [0.16, 0.22, 0.78, 1, 0.92, 0.42, 0.22, 0.16] as const;
const SPINE_Z_OFFSETS = [0, 0.02, -0.02, 0, 0.02, -0.01, 0, 0] as const;

/** Half the track width shared by every light-form study. */
const HALF_TRACK = 0.45;

export function segmentGeometry(segment: CarSegment): SegmentGeometry {
  return { ...GEOMETRY[segment] };
}

/** The champagne light-form profile: roof apex at x fraction `apexX`. */
export function lightFormSpine(segment: CarSegment): ReadonlyArray<Point3> {
  const { length, height, apexX } = segmentGeometry(segment);
  const xFractions = [0, 0.18, apexX - 0.18, apexX, apexX + 0.16, 0.76, 0.9, 1];

  return xFractions.map((fraction, index) => [
    (fraction - 0.5) * length,
    SPINE_Y_FRACTIONS[index] * height,
    SPINE_Z_OFFSETS[index],
  ] as const);
}

/** Wheel centres in front-left, front-right, rear-left, rear-right order. */
export function wheelAnchors(segment: CarSegment): ReadonlyArray<Point3> {
  const { wheelRadius, wheelSpacing } = segmentGeometry(segment);
  const front = -wheelSpacing / 2;
  const rear = wheelSpacing / 2;

  return [
    [front, wheelRadius, HALF_TRACK],
    [front, wheelRadius, -HALF_TRACK],
    [rear, wheelRadius, HALF_TRACK],
    [rear, wheelRadius, -HALF_TRACK],
  ];
}
