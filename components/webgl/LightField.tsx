"use client";

import { useGSAP } from "@gsap/react";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import { AdditiveBlending, type ShaderMaterial } from "three";
import { MaskText } from "@/components/motion/MaskText";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { CanvasHost } from "@/components/webgl/CanvasHost";
import { ScrollTrigger, registerGsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/** Scroll velocity (px/s) that saturates the field's acceleration. */
const VELOCITY_REFERENCE = 3200;

/** Idle drift, and the extra speed at full velocity, in clip units/second. */
const BASE_SPEED = 0.05;
const BOOST_SPEED = 0.3;

/** Particle density: per megapixel of viewport, with hard bounds. */
const PARTICLES_PER_MEGAPIXEL = 700;
const MIN_PARTICLES = 240;
const MAX_PARTICLES = 1000;

/**
 * The static composition under the canvas - and the whole field under reduced
 * motion or on lite devices: a warm floor glow, one soft diagonal band and a
 * scatter of frozen light streaks. Deterministic, so SSR and the client agree.
 */
const STATIC_FIELD =
  "radial-gradient(ellipse 65% 55% at 50% 60%, rgba(200,180,140,0.12), transparent 72%), linear-gradient(115deg, transparent 35%, rgba(232,220,194,0.05) 50%, transparent 65%)";

/** A tiny deterministic LCG: stable across server render, client and HMR. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function seededStreaks(count: number) {
  const random = seededRandom(13);

  return Array.from({ length: count }, () => ({
    x: random() * 88,
    y: 4 + random() * 92,
    length: 3 + random() * 16,
    opacity: 0.12 + random() * 0.4,
  }));
}

const STREAKS = seededStreaks(20);

function StaticField() {
  return (
    <div
      data-static-light-field=""
      className="absolute inset-0"
      style={{ background: STATIC_FIELD }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        {STREAKS.map((streak, index) => (
          <line
            key={index}
            x1={streak.x}
            y1={streak.y}
            x2={streak.x + streak.length}
            y2={streak.y}
            stroke="#e8dcc2"
            strokeOpacity={streak.opacity}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </div>
  );
}

/**
 * Where the light is: the same clip-space quad trick as `GrainField`, but each
 * vertex is one particle. `aSeed` packs the per-particle random values: the
 * phase along its lane, the lane itself, a depth class (speed, colour) and a
 * brightness.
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

interface ParticleFieldProps {
  /** Live scroll velocity in px/s, written by ScrollTrigger on the section. */
  velocityRef: RefObject<number>;
}

function ParticleField({ velocityRef }: ParticleFieldProps) {
  const material = useRef<ShaderMaterial>(null);
  /** Damped copy of the scroll velocity: the light lags the scroll like mass. */
  const smoothed = useRef(0);
  /** Integrated distance along the lanes, so speed changes never jump. */
  const travel = useRef(0);

  const count = useMemo(() => particleCount(), []);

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

/**
 * The Light Field - beat 8 of the home choreography, the WebGL "marvel"
 * moment: abstract particles as light streaks crossing the viewport,
 * accelerating with the scroll velocity (and settling when it stops). No car
 * geometry - this is light, not a car.
 *
 * Mounted through `CanvasHost`, so the canvas is lazy, DPR-clamped and
 * disposed on unmount; under reduced motion or on lite devices no canvas
 * mounts at all and the static composition carries the section. The section
 * never pins: there is no dead scroll space in any motion mode.
 */
export function LightField() {
  registerGsap();

  const section = useRef<HTMLElement>(null);
  const velocity = useRef(0);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) return;

      // Only the section's passage through the viewport drives the field.
      // getVelocity() is px/s; the particles read it through the ref and
      // integrate it themselves, so no React state is touched per frame.
      ScrollTrigger.create({
        trigger: section.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          velocity.current = self.getVelocity();
        },
      });
    },
    { scope: section, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <section
      ref={section}
      data-light-field=""
      className="relative overflow-hidden border-t border-graphite/40 bg-obsidian"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <StaticField />
        {reducedMotion ? null : (
          <CanvasHost className="absolute inset-0">
            <ParticleField velocityRef={velocity} />
          </CanvasHost>
        )}
      </div>

      <div className="relative z-10 mx-auto flex min-h-svh w-full max-w-[1600px] flex-col justify-between px-6 py-[clamp(3rem,10vh,6rem)] md:px-12">
        <SectionLabel index="07">The Light Field</SectionLabel>

        <div className="max-w-4xl">
          <MaskText
            as="h2"
            trigger="scroll"
            lines={["Speed,", "without mass."]}
            className="text-[clamp(2.75rem,min(8vw,12svh),8.5rem)] font-light leading-[0.92] tracking-[-0.03em] text-porcelain"
          />
          <p className="mt-6 font-serif text-xl italic leading-snug text-mist md:text-2xl">
            The field keeps pace.
          </p>
        </div>
      </div>
    </section>
  );
}
