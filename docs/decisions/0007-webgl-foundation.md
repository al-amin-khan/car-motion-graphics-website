# 0007 - WebGL foundation: lazy canvas host, grain field, device tiers

- Date: 2026-12-12
- Status: Accepted

## Context

Task 9 builds the WebGL foundation every 3D moment mounts through. The
architecture rules (spec section 14) require: canvases mount only after their
section is within ~1 viewport, DPR clamped to 2, disposal on unmount, and under
`prefers-reduced-motion` no WebGL except a static grain. The performance budget
(section 15) adds "WebGL disabled below a device-class threshold" for lite
devices. The `@react-three/fiber` Canvas API was verified against current
documentation through `ctx7` on 2026-12-12 rather than from memory.

## Decision

**One host, `CanvasHost` (`components/webgl/CanvasHost.tsx`).** It wraps
`@react-three/fiber`'s `<Canvas>` and:

- observes its own element with `IntersectionObserver` (`rootMargin: "100% 0px"`
  - one viewport of preload) and mounts the canvas on the first intersection,
  then disconnects: a canvas never pops in and out on scroll;
- passes `dpr={[1, 2]}` (`DPR_RANGE` in `lib/webgl/renderer.ts`) and the shared
  context options (`antialias: false`, `alpha: true`,
  `powerPreference: "high-performance"`);
- renders no canvas under reduced motion, on lite devices, or in browsers
  without `IntersectionObserver` (site degrades to its non-WebGL content);
- is `aria-hidden` - WebGL is atmosphere, content lives in the DOM.

**Disposal is R3F's job.** The current docs state that unmounting a Canvas
disposes its renderer, and that the reconciler disposes geometries, materials
and textures of removed objects at idle priority (`dispose={null}` opts out;
primitives and scenes are never disposed). The host therefore does not
double-dispose; its cleanup only disconnects the observer.

**Reduced motion = no WebGL.** `GrainField` reads `useReducedMotion()` itself:
when it matches, it renders a static SVG turbulence grain (plain CSS
background) instead of a canvas. This is the "static grain" the spec allows,
with zero WebGL cost. The overlay (`z-30`, under the nav) is always
`pointer-events-none`.

**Device tiers.** `deviceLite()` (`lib/motion/device.ts`) is the coarse gate:
reduced motion, viewport `< 768px`, `hardwareConcurrency <= 2`, or
`deviceMemory <= 2` marks a device lite. Missing capabilities count as
capable. These thresholds are deliberately blunt, tunable defaults - Task 20
owns the final device-class thresholds and any adaptive quality tiers on top.

**Grain shader** (`lib/webgl/renderer.ts`): a full-screen quad written
directly to clip space (camera-independent), one hash per fragment seeded by
`gl_FragCoord + uTime`, `uOpacity = 0.06`, `transparent`, no depth. The
`uTime` uniform is updated at ~12 fps (`GRAIN_FPS`), not per RAF, so the grain
steps at film rate instead of flickering at refresh rate.

**Dependency:** `@types/three@0.187.0` added as a devDependency - `three`
0.187.0 ships no type declarations, and the project's own shader code imports
its types. The version matches the installed `three` exactly.

## Consequences

- Every future 3D section (LightSweep, LightField, car handoff) mounts through
  `CanvasHost`; no component should create a raw `<Canvas>`.
- Lite devices and reduced-motion users get no animated grain; lite devices
  currently get no grain at all (the static fallback is only wired for
  reduced motion). Task 20 can extend the fallback if the tiering work wants it.
- The grain canvas is always-on while mounted (`frameloop="always"`, 12 fps
  uniform updates). `CanvasHost` exposes `frameloop` so still scenes can pass
  `"demand"`.
- jsdom has no WebGL: unit tests mock `@react-three/fiber` and drive the
  `IntersectionObserver` by hand (`tests/unit/canvas-host.test.tsx`).
