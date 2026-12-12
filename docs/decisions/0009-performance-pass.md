# 0009 - Performance pass: device tiers, lazy WebGL scenes, CSS grain

- Date: 2026-12-12
- Status: Accepted
- Supersedes parts of 0007 (grain rendering, device-tier thresholds)

## Context

Task 20 enforces the performance budget (spec section 15) with real
measurements. The desktop Lighthouse baseline on the production build was
LCP 686 ms and CLS ~0 - already inside the budgets - but 507 KB of script
against the 256 KB budget, and the mobile run scored 83 with 660 ms TBT.
Two causes dominated:

1. **Three.js + R3F (244 KB compressed, the single largest chunk) loaded on
   first paint.** `GrainField` (always mounted in the root layout) and
   `LightSweep` (above the fold) both mounted a WebGL canvas immediately, so
   the "Three.js lazy chunk" budget was never actually met.
2. **Framer Motion (~50 KB) loaded in the root layout** for two animations
   that are an opacity fade and one fallback overlay.

The device heuristic from 0007 (`innerWidth < 768`, cores, memory) also
treated every phone as lite and gave lite devices no grain at all.

## Decision

**Device tiers are a capability score, not a viewport check.**
`lib/motion/device.ts` scores small viewport (+1, +1 under 480 px), cores
(<= 2: +3, <= 4: +1), memory (<= 2 GB: +3, <= 4 GB: +1) and data-saver /
`prefers-reduced-data` (+3). `deviceLite()` is `score >= 3`, and
`useDeviceLite()` exposes it reactively (`useSyncExternalStore` on resize,
`false` during SSR/hydration). Reduced motion is still an unconditional lite.
Missing signals count as capable. A flagship phone therefore keeps its
shaders while a mid-range phone (small screen + 4 cores + 4 GB) does not.

DPR is deliberately *not* scored: every VEYRA canvas is DPR-clamped to 2
(`DPR_RANGE`), so a 3x phone screen costs the same fill rate as a 2x one.
Scoring it pushed every flagship phone into lite for no saving (review
finding, fixed here).

**Lite devices simplify every scrubbed timeline.** Arrival and Aerodynamics
keep their entrance/final states but create no pinned scrub timeline;
Lineup keeps its pin (the browsing mechanic) with `scrub: true` instead of
the 1 s smoothing; Cabin, Performance, Invitation and the scroll-triggered
`MaskText` reveals stay at their server-rendered final states; the model
hero and gallery parallaxes are skipped. One-shot entrance animations still
run - they are not scrub work. Full-capability devices are unchanged.

**WebGL scenes are dynamically imported, gated by approach or intent.**
- `GrainField` is now pure CSS: the turbulence tile on an oversized fixed
  layer, shifted at film rate with a compositor-only transform keyframe
  (`steps(12)`). No canvas, no RAF, works on lite devices, static under
  reduced motion. This supersedes 0007's WebGL grain (and its frameloop
  concern) outright.
- `LightSweep` renders its static gradient and arms the Three.js canvas on
  the first real scroll intent (`scroll`, `wheel`, `touchmove`, `keydown`) -
  the sweep has nothing to show before the pin scrubs.
- `LightField` keeps its static field and imports its canvas module only once
  the section is within one viewport (`useNearViewport`).

**Motion leaves the root layout.** `PageTransition` is a plain CSS keyframe
(the reveal was opacity-only anyway), and the handoff fallback overlay
(`HandoffOverlay`) is a dynamic chunk fetched only after a click on a browser
without View Transitions. `motion/react` no longer ships on first load.

**Hero image uses `preload` + `fetchPriority="high"`** - `priority` is
deprecated in Next 16 - and `next.config.ts` enables AVIF before WebP.

## Consequences

- Desktop: script transfer 507 KB -> 227 KB (budget 256 KB), LCP 686 ->
  634 ms, score 98 -> 99. Mobile: script 502 -> 216 KB, TBT 660 -> 365 ms,
  score 83 -> 88, LCP 2.4 s (budget 4 s).
- Wheel-scrolling the full home page on real GPU (Intel UHD, headless
  Chromium): 59.2 fps average, p95 frame 16.8 ms. The first scroll pays a
  one-time ~300 ms hitch while the Three.js chunk compiles.
- The Three.js chunk still loads when a user actually scrolls into a WebGL
  moment - that is the point of the lazy split, not a regression.
- Device classification depends on browser-exposed hardware signals; a
  browser that hides them gets the full experience. E2E runs on desktop
  viewports where a 4-core CI runner is not lite.
- The lite path is validated by `tests/e2e/lite.spec.ts` (390 px viewport,
  2 cores, 2 GB): no canvas on the home or model routes even after a full
  scroll, no Arrival/Aerodynamics pin, one Lineup pin, untouched final states
  in Cabin/Performance/Invitation. The mobile Lighthouse run is *not* a lite
  device (it emulates the network and CPU, not the hardware signals), so the
  Playwright run is the lite-path evidence.
- Lite devices now keep the grain (it is CSS), fixing 0007's noted gap.
