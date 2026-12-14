export type WheelId = "turbine" | "aero" | "blade";

export interface WheelOption {
  id: WheelId;
  name: string;
  detail: string;
}

/** Kept in the same order as the static preview's wheel list. */
export const WHEEL_OPTIONS: readonly WheelOption[] = [
  { id: "turbine", name: "Turbine", detail: "21″ forged alloy" },
  { id: "aero", name: "Aero", detail: "22″ aero disc" },
  { id: "blade", name: "Blade", detail: "22″ ten-blade" },
];

interface WheelPattern {
  spokes: number;
  swirl: number;
  rim: number;
}

const PATTERNS: Record<WheelId, WheelPattern> = {
  turbine: { spokes: 12, swirl: 0.35, rim: 0.94 },
  aero: { spokes: 5, swirl: 0, rim: 1 },
  blade: { spokes: 10, swirl: 0.12, rim: 0.9 },
};

export function wheelPattern(id: WheelId): WheelPattern {
  return { ...PATTERNS[id] };
}
