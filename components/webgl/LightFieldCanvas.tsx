"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { AdditiveBlending, type ShaderMaterial } from "three";
import { CanvasHost } from "@/components/webgl/CanvasHost";

/**
 * The Light Field's WebGL layer. Kept in its own module so the Three.js chunk
 * is only fetched when the section approaches the viewport (see `LightField`).
 */

/** Scroll velocity (px/s) that saturates the field's acceleration. */
const VELOCITY_REFERENCE = 3200;

/** Idle drift, and the extra speed at full velocity, in clip units/second. */
const BASE_SPEED = 0.05;
const BOOST_SPEED = 0.3;

/** Particle density: per megapixel of viewport, with hard bounds. */
const PARTICLES_PER_MEGAPIXEL = 700;
const MIN_PARTICLES = 240;
const MAX_PARTICLES = 1000;

/** A tiny deterministic LCG: stable across server render, client and HMR. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/**
 * Where the light is: the same clip-space quad trick as the old grain plane,
 * but each vertex is one particle. `aSeed` packs the per-particle random
 * values: the phase along its lane, the lane itself, a depth class (speed,
 * colour) and a brightness.
 */
const VERTEX_SHADER = /* glsl */ `
  uniform float uTravel;
  uniform float uVelocity;
  uniform float uTime;
  uniform float uPixelRatio;

  attribute vec4 aSeed;

  varying float vEnergy;
  varying float vSeed;

  void main() {
    // Deeper particles run faster: parallax without a z buffer.
    float laneSpeed = mix(0.6, 1.4, aSeed.z);
    float x = fract(aSeed.x + uTravel * laneSpeed);

    // A slow vertical breath keeps the field alive when the page is still.
    float y = aSeed.y + sin(uTime * 0.15 + aSeed.x * 6.2831) * 0.008;

    // The lane spans wider than the clip volume, so the wrap is never seen.
    gl_Position = vec4(mix(-1.3, 1.3, x), mix(-1.06, 1.06, y), 0.0, 1.0);

    float size = mix(11.0, 24.0, aSeed.w) * mix(1.0, 1.55, uVelocity);
    gl_PointSize = size * uPixelRatio;

    vEnergy = uVelocity;
    vSeed = aSeed.z;
  }
`;

/**
 * One point sprite = one streak: a bright head at the right of the sprite and
 * a tail fading left, thin across y. Faster scroll stretches the tail and
 * brightens the head; the palette stays champagne with a few near-white heads.
 */
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying float vEnergy;
  varying float vSeed;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;

    float along = clamp((p.x + 1.0) * 0.5, 0.0, 1.0);
    float tail = exp((along - 1.0) * mix(6.5, 2.6, vEnergy));
    float head = smoothstep(0.35, 0.9, along);
    float across = exp(-p.y * p.y * 22.0);

    float alpha =
      tail * (0.3 + 0.7 * head) * across * mix(0.25, 0.8, vSeed);

    vec3 champagne = vec3(0.784, 0.706, 0.549);
    vec3 glow = vec3(0.910, 0.863, 0.761);
    gl_FragColor = vec4(mix(champagne, glow, vSeed), alpha);
  }
`;

/**
 * Particle count from the viewport area - more light on a bigger stage, a
 * floor on small ones - bounded so a 5K display draws the same field.
 */
function particleCount(): number {
  const width = typeof window === "undefined" ? 1440 : window.innerWidth;
  const height = typeof window === "undefined" ? 900 : window.innerHeight;
  const megapixels = (width * height) / 1_000_000;
  return Math.round(
    Math.min(
      MAX_PARTICLES,
      Math.max(MIN_PARTICLES, megapixels * PARTICLES_PER_MEGAPIXEL),
    ),
  );
}

/**
 * The count follows the viewport: a resize re-derives it (one frame later, so
 * a drag-resize does not rebuild the buffers on every event) and the geometry
 * memoizes on it.
 */
function useParticleCount(): number {
  const [count, setCount] = useState(particleCount);

  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setCount(particleCount()));
    };

    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
    };
  }, []);

  return count;
}

function ParticleField({
  velocityRef,
}: {
  /** Live scroll velocity in px/s, written by ScrollTrigger on the section. */
  velocityRef: RefObject<number>;
}) {
  const material = useRef<ShaderMaterial>(null);
  /** Damped copy of the scroll velocity: the light lags the scroll like mass. */
  const smoothed = useRef(0);
  /** Integrated distance along the lanes, so speed changes never jump. */
  const travel = useRef(0);

  const count = useParticleCount();

  const seeds = useMemo(() => {
    const random = seededRandom(31);
    const data = new Float32Array(count * 4);
    for (let index = 0; index < count; index += 1) {
      data[index * 4 + 0] = random(); // phase along the lane
      data[index * 4 + 1] = random(); // vertical lane
      data[index * 4 + 2] = random(); // depth class
      data[index * 4 + 3] = random(); // brightness
    }
    return data;
  }, [count]);

  // Points needs a position attribute to size its draw call; the shader
  // derives the real position from aSeed, so this buffer is a dummy.
  const positions = useMemo(() => new Float32Array(count * 3), [count]);

  const uniforms = useMemo(
    () => ({
      uTravel: { value: 0 },
      uVelocity: { value: 0 },
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
    }),
    [],
  );

  useFrame((state, delta) => {
    const shader = material.current;
    if (!shader) return;

    const target = Math.min(
      1,
      Math.abs(velocityRef.current ?? 0) / VELOCITY_REFERENCE,
    );
    // Exponential smoothing, frame-rate independent.
    smoothed.current += (target - smoothed.current) * (1 - Math.exp(-delta * 5));

    // Scrolling refreshes the velocity; stopping lets the field settle on its
    // own instead of staying accelerated forever.
    velocityRef.current *= Math.exp(-delta * 4);

    travel.current += delta * (BASE_SPEED + smoothed.current * BOOST_SPEED);

    shader.uniforms.uTravel.value = travel.current;
    shader.uniforms.uVelocity.value = smoothed.current;
    shader.uniforms.uTime.value = state.clock.elapsedTime;
    shader.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 4]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        transparent
        depthTest={false}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

export function LightFieldCanvas({
  velocityRef,
}: {
  velocityRef: RefObject<number>;
}) {
  return (
    <CanvasHost className="absolute inset-0">
      <ParticleField velocityRef={velocityRef} />
    </CanvasHost>
  );
}
