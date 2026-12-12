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

/** Peak opacity of the grain overlay - barely-there film grain. */
export const GRAIN_OPACITY = 0.06;

/** Grain refreshes per second. The uniform is only updated at this rate. */
export const GRAIN_FPS = 12;

/**
 * Full-screen quad: ignores the camera and writes clip space directly, so the
 * same plane covers the viewport at any aspect ratio.
 */
export const GRAIN_VERTEX_SHADER = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Time-seeded white noise, one hash per fragment. Low opacity, no colour
 * shift: it reads as film grain over the obsidian base.
 */
export const GRAIN_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uOpacity;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    float noise = hash(gl_FragCoord.xy + vec2(uTime * 37.0, uTime * 17.0));
    gl_FragColor = vec4(vec3(noise), uOpacity);
  }
`;
