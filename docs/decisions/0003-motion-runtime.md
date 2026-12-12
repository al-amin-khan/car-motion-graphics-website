# 0003 - Motion runtime dependencies and wiring

- Date: 2026-12-12
- Status: Accepted

## Context

Task 3 installs the motion stack the whole site builds on (GSAP, Lenis, Motion,
Three.js). The global constraint applies: never pin versions from memory - install
with `@latest` and record the resolved versions here. APIs were verified against
current documentation through `ctx7` on 2026-12-12 instead of training data.

## Decision

Installed with `pnpm add gsap @gsap/react motion three @react-three/fiber lenis`:

| Package | Resolved version |
| --- | --- |
| gsap | 3.15.1 |
| @gsap/react | 2.1.2 |
| lenis | 1.3.30 |
| motion | 15.0.2 |
| three | 0.187.0 |
| @react-three/fiber | 9.8.2 |

Wiring (all in `lib/motion/` and `components/motion/`):

- **One RAF loop.** Lenis runs with `autoRaf: false` and is driven by the GSAP
  ticker: `gsap.ticker.add((time) => lenis.raf(time * 1000))` (GSAP ticks in
  seconds, Lenis wants milliseconds), with `gsap.ticker.lagSmoothing(0)` so
  scrubbed animations do not drift against the smoothed scroll.
- **Reduced motion is a hard switch.** `ReducedMotionProvider` reads
  `(prefers-reduced-motion: reduce)` via `useSyncExternalStore` (SSR-safe:
  `false` on the server, settles after hydration without a mismatch) and exposes
  it through context as `useReducedMotion()`. When it matches, Lenis is never
  constructed - the page scrolls natively.
- **House easing.** `registerGsap()` registers `ScrollTrigger` (and `useGSAP`)
  exactly once and sets `gsap.defaults({ ease: "expo.out", duration: 1 })`,
  matching the expo/power-out discipline in `lib/motion/tokens.ts`
  (never back/elastic).

## Consequences

- `motion`, `three` and `@react-three/fiber` are installed now but first consumed
  by later tasks (page transitions, WebGL sections); they only add install weight
  until then.
- Motion islands should call `registerGsap()` before creating tweens and read
  `useReducedMotion()` to render static final states.
- `pnpm peers check` reports unmet peers for `@types/node` (vitest wants
  `^22 || >=24`, project has 20.19.43) and `eslint` 10 (React/a11y/import plugins
  declare support up to eslint 9). Both predate this decision; the gates
  (`pnpm lint`, `pnpm build`, `pnpm test`) pass, so they are recorded, not acted on
  here.
