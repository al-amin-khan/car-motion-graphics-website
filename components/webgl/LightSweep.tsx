"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import type { ShaderMaterial } from "three";
import { CanvasHost } from "@/components/webgl/CanvasHost";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/** How strongly the sweep paints over the page - light, not a spotlight. */
const SWEEP_INTENSITY = 0.5;

/**
 * Static light for reduced motion (and the base tone under the canvas): a
 * soft diagonal champagne band, the same gesture as the shader without WebGL.
 */
const STATIC_LIGHT =
  "radial-gradient(ellipse 60% 55% at 50% 82%, rgba(200,180,140,0.14), transparent 70%), linear-gradient(118deg, transparent 36%, rgba(232,220,194,0.08) 50%, transparent 64%)";

/**
 * Full-screen quad that ignores the camera and writes clip space directly,
 * matching `GrainField`. `uv` runs 0..1 across the viewport.
 */
const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * A soft diagonal gradient band. `uProgress` (0..1, driven by the Arrival
 * pin) slides the band from below the fold to above it; the light thins out
 * with distance from its source near the floor line.
 */
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uProgress;
  uniform float uIntensity;

  varying vec2 vUv;

  void main() {
    // Diagonal coordinate: lower-left to upper-right.
    float diagonal = vUv.x * 0.72 + (1.0 - vUv.y) * 0.52;
    // The band travels across the frame as the section is scrubbed.
    float travel = mix(-0.45, 1.45, uProgress);
    // Square by hand: GLSL leaves pow(x, y) undefined for x < 0, and the
    // offset is negative over most of the frame.
    float d = (diagonal - travel) * 3.2;
    float band = exp(-d * d);
    // Light gathers toward the floor - it has a source, not a wash.
    float floor = smoothstep(0.0, 1.0, 1.0 - vUv.y);
    float vignette = 1.0 - smoothstep(0.3, 1.4, length(vUv - vec2(0.5, 0.72)));

    vec3 champagne = vec3(0.784, 0.706, 0.549);
    vec3 glow = vec3(0.910, 0.863, 0.761);
    vec3 color = mix(champagne, glow, band * 0.55);

    float alpha = band * (0.22 + 0.78 * floor) * vignette * uIntensity;
    gl_FragColor = vec4(color, alpha);
  }
`;

interface SweepPlaneProps {
  /** Scroll progress (0..1) of the pinned hero, written by ScrollTrigger. */
  progressRef: RefObject<number>;
}

function SweepPlane({ progressRef }: SweepPlaneProps) {
  const material = useRef<ShaderMaterial>(null);
  /** Damped copy of the scroll progress: the light lags the scroll like mass. */
  const smoothed = useRef(0);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uIntensity: { value: SWEEP_INTENSITY },
    }),
    [],
  );

  useFrame((_, delta) => {
    const shader = material.current;
    if (!shader) return;

    const target = progressRef.current ?? 0;
    // Exponential smoothing, frame-rate independent.
    smoothed.current += (target - smoothed.current) * (1 - Math.exp(-delta * 2.5));
    shader.uniforms.uProgress.value = smoothed.current;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

export interface LightSweepProps {
  /** Scroll progress (0..1) that drives the sweep. */
  progressRef: RefObject<number>;
  className?: string;
}

/**
 * The Arrival's WebGL light: a diagonal gradient plane driven by the hero's
 * scroll progress. Decorative and pointer-transparent. Under reduced motion it
 * degrades to a static CSS gradient; on lite devices no canvas mounts and the
 * hero's CSS floor light carries the atmosphere (the GrainField pattern).
 */
export function LightSweep({ progressRef, className }: LightSweepProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      data-light-sweep=""
      className={["pointer-events-none overflow-hidden", className]
        .filter(Boolean)
        .join(" ")}
    >
      {reducedMotion ? (
        <div
          data-static-light=""
          className="absolute inset-0"
          style={{ background: STATIC_LIGHT }}
        />
      ) : (
        <CanvasHost className="h-full w-full">
          <SweepPlane progressRef={progressRef} />
        </CanvasHost>
      )}
    </div>
  );
}
