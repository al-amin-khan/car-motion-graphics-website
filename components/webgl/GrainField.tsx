"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { ShaderMaterial } from "three";
import { CanvasHost } from "@/components/webgl/CanvasHost";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";
import {
  GRAIN_FPS,
  GRAIN_FRAGMENT_SHADER,
  GRAIN_OPACITY,
  GRAIN_VERTEX_SHADER,
} from "@/lib/webgl/renderer";

/** Minimum seconds between noise updates - the grain runs at ~12 fps. */
const FRAME_INTERVAL = 1 / GRAIN_FPS;

/**
 * Static grain for reduced motion: an SVG turbulence tile, no WebGL at all.
 * The spec allows "no WebGL except a static grain" - this is that grain.
 */
const STATIC_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

function GrainPlane() {
  const material = useRef<ShaderMaterial>(null);
  const lastUpdate = useRef(0);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: GRAIN_OPACITY },
    }),
    [],
  );

  useFrame((state) => {
    const shader = material.current;
    if (!shader) return;

    const elapsed = state.clock.elapsedTime;
    if (elapsed - lastUpdate.current < FRAME_INTERVAL) return;
    lastUpdate.current = elapsed;
    shader.uniforms.uTime.value = elapsed;
  });

  return (
    <mesh frustumCulled={false}>
      {/* The vertex shader writes clip space directly: a full-screen quad. */}
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={GRAIN_VERTEX_SHADER}
        fragmentShader={GRAIN_FRAGMENT_SHADER}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Full-screen film grain over the whole site.
 *
 * Animated as a WebGL shader plane at low opacity (~0.06) when motion is
 * allowed; under reduced motion it degrades to a static SVG grain. The
 * overlay never captures pointer events. Mounted once in the root layout.
 */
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
      {reducedMotion ? (
        <div
          data-static-grain=""
          className="absolute inset-0"
          style={{ backgroundImage: STATIC_GRAIN, opacity: GRAIN_OPACITY }}
        />
      ) : (
        <CanvasHost className="h-full w-full">
          <GrainPlane />
        </CanvasHost>
      )}
    </div>
  );
}
