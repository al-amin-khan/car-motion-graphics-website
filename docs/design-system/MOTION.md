# MOTION - the VEYRA motion language

The motion is the product: every scroll should feel the mass, speed and silence
of the car. This file records the principles and the rules the code follows.
The timings themselves live in `TOKENS.md` (and in `lib/motion/tokens.ts`).

## Principles

1. **Weight.** Things decelerate like mass: long ease-outs, no bounce, no
   elastic, no snap-back. A transition ends by coming to rest.
2. **Inertia.** Smooth the wheel input once. The pinned image, drawing and
   controls follow the resulting scroll position directly.
3. **Restraint.** At most two focal motions at once; everything else holds.
   One movement reads as intention, five read as noise.
4. **Choreography.** Sequences stagger in reading order (60-90ms between
   masked tokens is the house default), not all at once.
5. **Continuity.** The car persists across routes - the eye never loses the
   subject between a lineup panel, its model page and the next model.

## Easing and timing discipline

- Only the house curves: `expo.out` / `power4.out` / `power2.inOut` in GSAP,
  `--ease-out-expo` / `--ease-in-out-quint` in CSS. **Never `back` or
  `elastic`.**
- `registerGsap()` sets the defaults once: `expo.out`, 1s. Individual tweens
  shorten for small UI moves, never lengthen past the cinematic token without
  a reason (the boot, the handoff).
- Home pins use `scrub: true`. Home reveals in ordinary flow can ease for
  200 ms. Use the progress curve inside the shot to suggest acceleration.
  Seeking with a range input cancels wheel inertia immediately (ADR 0011).

## Property discipline

- Prefer **transform, opacity and clip-path**. The technical drawing also
  uses SVG stroke offsets for the outline and one shared set of streamlines.
  Never animate width, height, top, left, margin or any layout property.
- Mask reveals move `yPercent`, parallax moves `y`, the grain moves
  `translate3d`, the cabin opens with `clip-path`, the page reveal is opacity.
  The grain fades out over 90 ms during scroll and returns over 320 ms at rest.
- WebGL canvases are decoration: `CanvasHost` mounts them lazily (one
  viewport of preload), clamps DPR to 2, hides them from assistive technology
  and lets R3F dispose the context on unmount. `LightSweep` arms on scroll
  intent, `LightField` on approach. Continuous rendering pauses outside the
  viewport. Three.js never loads on first paint.

## Reduced motion

`prefers-reduced-motion: reduce` is a first-class path, not a degradation:

- `ReducedMotionProvider` subscribes once at the root; every island reads
  `useReducedMotion()` and renders its **static final state**: content visible,
  no pinning, no scrubbing, no WebGL (the grain stays as a static layer per
  spec §14), no Lenis (the page scrolls natively), an instant page cut and no
  car handoff.
- Server HTML is always the readable final state; hidden start states are
  applied in the browser right before animating, so no-JS users read the page
  too.
- CSS motion declares its own parity with `motion-reduce:` variants and the
  `@media (prefers-reduced-motion: reduce)` block in `globals.css`.

## The lite tier

`deviceLite()` (`lib/motion/device.ts`) is a capability score, not a viewport
check: small viewport, few cores / little memory, data-saver or
`prefers-reduced-data` add points; `score >= 3` is lite. DPR is deliberately
not scored (canvases clamp to 2 anyway). `useDeviceLite()` exposes it
reactively; reduced motion is unconditionally lite.

On a lite device:

- no WebGL canvas at all - each scene keeps a deterministic static composition;
- scrubbed timelines collapse to their final states (Arrival, Aerodynamics,
  Cabin, Performance, Invitation, scroll-triggered mask reveals, model
  hero/gallery parallax);
- the Lineup keeps its one pin and its native range control for browsing;
- one-shot entrance animations still run; they are not per-frame work.

## Choreography notes

- The boot sequence is capped at ~1.4s, skippable, and never rendered under
  reduced motion.
- The boot curtain uncovers the Aeon light blade. The photograph resolves
  as the headline rises. Skip and Escape finish both sequences. The pinned
  camera moves closer as the name rises behind the roof. The previous and
  next controls change models on request, with an immediate cut for reduced
  motion. The model page receives the selected car from that stage.
- The departing camera pushes toward the wheel. The wheel crop opens vertically
  and the lineup plates follow in order. The Aeon profile draws on approach,
  accelerates through the flow study, then resolves into its photograph from
  nose to tail. Outline, Airflow and Finish seek to approximately 14%, 32%
  and 100% of the pin. From 49% to 96% a feathered mask crosses the
  registered photograph at constant speed, followed by a short hold.
  On lite devices and under reduced motion the complete drawing stays in view.
  The cabin opens along the dashboard and then into the full interior.
  Frame the center console on wide screens and the steering wheel on phones.
  The closing particle paths follow the same curves as the static light field.
  The entire field opens from a narrow band and folds away on exit.
- Hover motion is composite-only and small: image scale `1.02`, arrow
  `translate-x-1`, colour fades at `--dur-base`; under reduced motion the
  hover transforms are removed, the colour change stays.

## Continuity: the car handoff

`CarHandoff` pairs the car image between routes. Where the View Transitions
API exists it animates through React's `<ViewTransition>` (900ms expo morph,
500ms root crossfade, styles in `globals.css`); otherwise a lazy Framer Motion
overlay flies the hero from the measured source rect to the measured target
rect. Both paths share `lib/motion/geometry.ts`, so they behave identically.
The page reveal (`PageTransition`) is opacity-only and keyed by pathname, and
stands down for handoff links and reduced motion.
