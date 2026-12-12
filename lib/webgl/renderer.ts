/**
 * Shared WebGL renderer configuration and shader sources.
 *
 * Every VEYRA canvas goes through `CanvasHost`, so the DPR clamp and context
 * options live here once (spec section 14: DPR clamped to 2).
 */

/** Highest device pixel ratio a VEYRA canvas may render at (spec section 14). */
export const MAX_DPR = 2;

/** R3F `dpr` prop: never below 1, never above {@link MAX_DPR}. */
export const DPR_RANGE: [number, number] = [1, MAX_DPR];

/**
 * WebGL context options shared by every VEYRA canvas: no antialiasing (the
 * atmosphere work draws soft fields, not edges), a transparent buffer so the
 * obsidian page shows through, and a high-performance power hint.
 */
export const CANVAS_GL_OPTIONS = {
  antialias: false,
  alpha: true,
  powerPreference: "high-performance",
} as const;

