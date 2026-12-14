# 3D GLTF Configurator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `mode="gltf"` a real, opt-in 3D design study on every model page while keeping today's photographic crossfade as the default and the static fallback.

**Architecture:** Data-only asset contract and geometry parameters in `content/` and `lib/configurator/`; an R3F light-form scene behind a dynamically imported client island; a narrow `interactive` opt-in on the existing `CanvasHost`; and DOM keyboard controls outside the canvas. Three.js never loads before the visitor opts in, and reduced motion / lite devices never mount a canvas.

**Tech Stack:** Next.js 16.5.1, React 19.3.1, TypeScript, Tailwind v4.3.3, `@react-three/fiber` 9.8.2, three 0.187.0, Vitest + Testing Library, Playwright + axe, Lighthouse CI.

**Spec:** `docs/superpowers/specs/2026-12-14-gltf-configurator-design.md`

## Global Constraints

- Node >= 22, pnpm 12.25.1. No new runtime dependencies; `three/addons` is available if needed later, not in this slice.
- Verify every framework/library API against current docs before coding (`npx ctx7@latest`; Next's bundled guides in `node_modules/next/dist/docs/`), never from memory.
- Conventional commits, one milestone slice per commit. Never commit or push to `main`. Branch stays `feature/gltf-configurator` from `develop`.
- House motion: expo/power-out curves only, no bounce/elastic; animate transform/opacity, never layout properties; at most two focal motions.
- `CanvasHost` default remains non-interactive (`pointer-events: none`, `aria-hidden`); DPR clamped to 2; no canvas under reduced motion or `deviceLite()`; R3F disposes on unmount.
- Reduced motion and lite devices are first-class final states, not degradations.
- Performance budgets from spec §15 stay enforced: LCP < 2.5 s desktop / < 4 s mobile, CLS < 0.05, Three.js off first paint.
- Every meaningful change updates `docs/state/PROGRESS.md`; architecture choices get an ADR.
- All new code passes `pnpm lint`, `pnpm typecheck`, `pnpm test` before commit.

## Review Focus

- **Long model/label copy** ("VEYRA Meridian Grand Touring Edition") must not clip the toggle, step buttons or price — pinned by Task 6's injected-long-label 320px e2e.
- **Missing image variants** must leave the photographic plate and its alt copy intact when 3D is off — pinned by Task 5's preserved failure test.
- **Reduced motion / lite devices** must show no toggle, no canvas and the static plate — pinned by Task 5's unit tests, Task 6's reduced-motion e2e and Task 6's extension to `tests/e2e/lite.spec.ts`.
- **Keyboard-only use** of the 3D view: labelled DOM controls must rotate the study without touching the canvas — pinned by Task 4's `step()` unit test and Task 6's keyboard e2e.
- **Extreme viewports** (320 px and 2560 px) must have no horizontal overflow — pinned by Task 6's viewport e2e.

---

### Task 1: Asset contract and light-form geometry data

**Files:**
- Modify: `content/models/types.ts`
- Create: `lib/configurator/contract.ts`, `lib/configurator/geometry.ts`, `lib/configurator/wheels.ts`
- Test: `tests/unit/configurator-data.test.ts`

**Interfaces:**
- Consumes: `CarSegment` from `content/models/types.ts`.
- Produces:
  - `export interface Model3DAsset { version: 1; modelUrl?: string; wheels?: Record<string, string> }` and `model3d?: Model3DAsset` on `CarModel`.
  - `export const GLB_BODY_MATERIAL = "veyra_body"`, `GLB_ACCENT_MATERIAL = "veyra_accent"`, `GLB_WHEEL_ANCHORS: readonly ["veyra_wheel_fl","veyra_wheel_fr","veyra_wheel_rl","veyra_wheel_rr"]`, `has3DAsset(asset?: Model3DAsset): boolean`.
  - `export interface SegmentGeometry { length: number; height: number; apexX: number; wheelRadius: number; wheelSpacing: number }`, `segmentGeometry(segment: CarSegment): SegmentGeometry`, `lightFormSpine(segment: CarSegment): ReadonlyArray<readonly [number, number, number]>`, `wheelAnchors(segment: CarSegment): ReadonlyArray<readonly [number, number, number]>`.
  - `export type WheelId = "turbine" | "aero" | "blade"`, `export interface WheelOption { id: WheelId; name: string; detail: string }`, `WHEEL_OPTIONS: readonly WheelOption[]`, `wheelPattern(id: WheelId): { spokes: number; swirl: number; rim: number }`.

- [ ] **Step 1: Write the failing test** in `tests/unit/configurator-data.test.ts`:
  - `segmentGeometry("hypercar")` equals `{ length: 5, height: 1.12, apexX: 0.42, wheelRadius: 0.34, wheelSpacing: 2.9 }`; the other three segments have their own distinct tables (sedan `{5.3,1.48,0.5,0.36,3.1}`, suv `{5.1,1.78,0.55,0.39,3}`, gt `{4.9,1.32,0.46,0.36,2.85}`).
  - `lightFormSpine("hypercar")` has 8 points, the fourth point's y equals `1.12`, the first and last x are `-2.5` and `2.5`, and the result is unchanged on a second call.
  - `wheelAnchors("gt")` has 4 points at x `±1.425` and z `±0.45`.
  - `wheelPattern` returns exactly `{spokes:12,swirl:0.35,rim:0.94}` for turbine, `{5,0,1}` for aero, `{10,0.12,0.9}` for blade; `WHEEL_OPTIONS` has those three ids in that order with the existing names/details (`21″ forged alloy`, `22″ aero disc`, `22″ ten-blade`).
  - `has3DAsset(undefined)` is false, `has3DAsset({version:1})` is false, `has3DAsset({version:1,modelUrl:"/media/models/aeon.study.glb"})` is true; the three GLB name constants equal their documented strings.
- [ ] **Step 2: Run `pnpm test`** — expected FAIL, modules missing.
- [ ] **Step 3: Implement** the interfaces above. `lightFormSpine` derives points from `length`, `height` and `apexX` with the fractions `0, 0.18, apexX-0.18, apexX, apexX+0.16, 0.76, 0.9, 1` and y fractions `0.16, 0.22, 0.78, 1, 0.92, 0.42, 0.22, 0.16`; z offsets `0, 0.02, -0.02, 0, 0.02, -0.01, 0, 0`. Add `model3d?: Model3DAsset` to `CarModel` without changing any of the four model files.
- [ ] **Step 4: Run `pnpm test`** — expected PASS (95+ tests).
- [ ] **Step 5: Commit** `feat(configurator): add asset contract and light-form geometry`.

### Task 2: Deterministic SVG fallback

**Files:**
- Create: `components/model/LightFormFallback.tsx`
- Test: `tests/unit/light-form-fallback.test.tsx`

**Interfaces:**
- Consumes: `lightFormSpine`, `wheelAnchors` (Task 1).
- Produces: `export function LightFormFallback({ segment, tint, className }: { segment: CarSegment; tint: string; className?: string }): ReactNode` — a pure SVG, no client code.

- [ ] **Step 1: Write the failing test**: rendering with `segment="hypercar"` and `tint="#c8b48c"` produces one `<svg>` with `viewBox="-3 -2 6 4"`, one `<polyline>` whose `stroke` is `#c8b48c`, four `<circle>` elements, and no `<canvas>`.
- [ ] **Step 2: Run `pnpm test`** — expected FAIL, module missing.
- [ ] **Step 3: Implement** the component: project each spine point's first two coordinates into the viewBox, draw them as one champagne polyline, draw one circle per wheel anchor at its x/y with radius from `segmentGeometry(segment).wheelRadius`; mark the SVG `aria-hidden` and leave `className` for the caller.
- [ ] **Step 4: Run `pnpm test`** — expected PASS.
- [ ] **Step 5: Commit** `feat(configurator): add static light-form fallback`.

### Task 3: Interactive opt-in on CanvasHost

**Files:**
- Modify: `components/webgl/CanvasHost.tsx` (props interface + style), `tests/unit/canvas-host.test.tsx`
- Test: `tests/unit/canvas-host.test.tsx`

**Interfaces:**
- Consumes: existing `CanvasHostProps`.
- Produces: `interactive?: boolean` (default `false`) on `CanvasHostProps`; when true the Canvas `style` is `{ pointerEvents: "auto" }`, otherwise the current `{ pointerEvents: "none" }`. All other behavior, including `aria-hidden` and the capability gates, is unchanged.

- [ ] **Step 1: Add the failing test** after the existing pointer-events test: render `<CanvasHost interactive>…</CanvasHost>`, trigger intersection, expect `canvasMock.mock.calls[0][0].style` to equal `{ pointerEvents: "auto" }`. Keep the existing default test asserting `"none"`.
- [ ] **Step 2: Run `pnpm test`** — expected FAIL (style still `"none"`).
- [ ] **Step 3: Implement** the prop and the style branch. Do not remove `aria-hidden`; interactive pointer access does not make the decorative canvas a focus target.
- [ ] **Step 4: Run `pnpm test`** — expected PASS.
- [ ] **Step 5: Commit** `feat(webgl): allow explicit pointer access on canvas host`.

### Task 4: R3F light-form study

**Files:**
- Create: `components/model/Configurator3D.tsx`, `tests/unit/configurator-3d.test.tsx`

**Interfaces:**
- Consumes: `CanvasHost` with `interactive` (Task 3), `lightFormSpine`/`wheelAnchors`/`segmentGeometry` (Task 1), `wheelPattern` and `WheelId` (Task 1), `useReducedMotion` and `useDeviceLite`.
- Produces:
  - `export const ROTATION_STEP = 0.12`, `export const ROTATION_LIMIT = 0.7`.
  - `export interface Configurator3DProps { segment: CarSegment; paintHex: string; trimId: string; baseTrimId: string; wheelId: WheelId; onUnsupported?: () => void }`.
  - `export interface Configurator3DHandle { step(direction: -1 | 1): void }`.
  - `export const Configurator3D: ForwardRefExoticComponent<...>` rendering a wrapper with `data-config-3d=""` and `data-rotation` (three decimals), and `CanvasHost interactive` containing the scene.

- [ ] **Step 1: Write the failing tests** in `tests/unit/configurator-3d.test.tsx`, mocking `@react-three/fiber`'s `Canvas` to `null` and `useFrame` to a no-op and installing `IntersectionObserver`/`matchMedia` as in `tests/unit/canvas-host.test.tsx`:
  - `ref.current?.step(1)` moves `data-rotation` from `0.000` to `0.120`; `step(-1)` returns it to `0.000`; ten `step(1)` calls clamp at `0.700`.
  - a pointer drag of 100 px to the right increases `data-rotation` by `0.4` (factor `0.004` per px) and never past `0.700`.
  - the scene never renders under reduced motion (`matchMedia` returns true): wrapper absent, `CanvasHost` not observed.
  - stubbing `HTMLCanvasElement.prototype.getContext` to return `null` calls `onUnsupported` once and renders no `CanvasHost`.
- [ ] **Step 2: Run `pnpm test`** — expected FAIL, module missing.
- [ ] **Step 3: Implement**. Own `rotation` state in the wrapper, clamped to `[-ROTATION_LIMIT, ROTATION_LIMIT]`; pointer handlers set it 1:1 from `startRotation + (dx * 0.004)`, and on release decay the residual velocity with `requestAnimationFrame` (`velocity *= 0.92`, stop below `0.001`, cancel on unmount). Check WebGL support in an effect (`document.createElement("canvas").getContext("webgl2")`); if absent, call `onUnsupported` and render no host. Build a `TubeGeometry` once from a `CatmullRomCurve3` of the spine (radius `0.02`), material `meshStandardMaterial` with `color="#0a0b0d"`, `emissive={paintHex}`, `emissiveIntensity={0.6}`, `metalness={0.7}`, `roughness={0.35}`. Render four wheel line-loops at `wheelAnchors` using `wheelPattern(wheelId)` for spoke count/swirl and rim size; `trimId === baseTrimId` keeps the base accent, any other trim adds one champagne blade. In `useFrame`, damp the group's `rotation.y` toward `rotation` with `Math.min(1, delta * 6)` — no overshoot, no bounce. Add an obsidian floor, a low champagne point light and ambient light. No HDRI or post-processing.
- [ ] **Step 4: Run `pnpm test`** — expected PASS.
- [ ] **Step 5: Commit** `feat(configurator): add the R3F light-form study`.

### Task 5: Configurator opt-in and stage switching

**Files:**
- Modify: `components/model/ConfigPreview.tsx`, `tests/unit/config-preview.test.tsx`
- Test: `tests/unit/config-preview.test.tsx`, `tests/unit/light-form-fallback.test.tsx`

**Interfaces:**
- Consumes: `Configurator3D` + `ROTATION_STEP` (Task 4), `WHEEL_OPTIONS`/`WheelId` (Task 1), `LightFormFallback` (Task 2), `useReducedMotion`, `useDeviceLite`.
- Produces: no new public API; `ConfigPreview` keeps `mode?: ConfiguratorMode` and all existing `data-*` attributes and price behaviour.

- [ ] **Step 1: Update the failing tests**. Replace the test `'renders no 3D canvas in the reserved "gltf" mode either'` with `'renders no canvas before the 3D study is activated'` (assert `container.querySelector("canvas")` is null in `mode="gltf"`). Add: `mode="static"` renders no `[data-config-3d-toggle]`; in `mode="gltf"` the toggle exists after `useEffect` runs (wrap render in `act()`); clicking the toggle mounts `[data-config-3d-stage]` with the fallback SVG when WebGL is mocked away (stub `getContext` to return `null`), and shows `[data-config-3d-step-left]`, `[data-config-3d-step-right]` and `[data-config-3d-exit]`; clicking exit restores the photographic `<figure>`; with `matchMedia("(prefers-reduced-motion: reduce)")` true or `hardwareConcurrency === 2`, no toggle renders. Mock the dynamically imported module so jsdom never loads R3F.
- [ ] **Step 2: Run `pnpm test`** — expected FAIL (no toggle).
- [ ] **Step 3: Implement**. Import `WHEEL_OPTIONS` from `lib/configurator/wheels` instead of the local array. Add `mounted` state set in an effect, `view3d` state, and a `ref` to `Configurator3DHandle`. Compute `capable = mounted && !useReducedMotion() && !useDeviceLite()` with the hooks called unconditionally at the top. In `mode="gltf" && capable`, render a labelled `data-config-3d-toggle` button ("View as 3D study") in the header; when active, replace the `<figure>` with `data-config-3d-stage` containing the dynamically imported `Configurator3D` (`next/dynamic`, `ssr: false`, `loading` placeholder) and a visually hidden text description, plus the three labelled DOM controls wired to `ref.current?.step(-1|1)` and `setView3d(false)`. Pass `baseTrimId={model.trims[0].id}` and `onUnsupported={() => setUnsupported(true)}`. When capability is false or `unsupported` is true, render `LightFormFallback` inside the stage with `tint={color.hex}`. Keep paint, trim, wheel and price controls and their markup unchanged, including the alt-copy failure path.
- [ ] **Step 4: Run `pnpm test`, `pnpm typecheck`, `pnpm lint`** — expected PASS.
- [ ] **Step 5: Commit** `feat(configurator): add opt-in 3D view to configuration preview`.

### Task 6: Enable the mode and verify in a browser

**Files:**
- Modify: `app/models/[slug]/page.tsx`, `tests/e2e/lite.spec.ts`
- Create: `tests/e2e/configurator.spec.ts`
- Test: `pnpm e2e`

**Interfaces:**
- Consumes: `ConfigPreview` with `mode="gltf"` (Task 5).
- Produces: `mode="gltf"` active on all four model pages; Playwright coverage of activation, rotation, static paths and viewport extremes.

- [ ] **Step 1: Write the failing e2e** `tests/e2e/configurator.spec.ts`:
  - on `/models/aeon`, `[data-config-3d-toggle]` is visible and `canvas` count is 0 before activation; after click, `[data-config-3d]` is visible and a canvas mounts; `data-rotation` increases after `[data-config-3d-step-right]` and decreases after left; `[data-config-3d-exit]` returns to the plate and unmounts the canvas; selecting a trim after 3D use still updates `[data-config-price]`.
  - with `page.emulateMedia({ reducedMotion: "reduce" })`, no toggle, no canvas and the photographic plate is visible.
  - at 1440 × 900, 390 × 844, 320 × 700 and 2560 × 1440, `document.documentElement.scrollWidth <= clientWidth`; inject a long label into the model-name element at 320 × 700 and assert the same, with toggle/controls visible when active.
  - with the keyboard only, Tab reaches the toggle and the step buttons, and ArrowRight/ArrowLeft via the buttons change `data-rotation`.
  - run axe (mirroring `tests/e2e/a11y.spec.ts`) on the activated state and assert no violations.
  - extend `tests/e2e/lite.spec.ts`'s model-page test with `expect(page.locator("[data-config-3d-toggle]")).toHaveCount(0)`.
- [ ] **Step 2: Run `pnpm e2e`** — expected FAIL (no toggle yet).
- [ ] **Step 3: Implement** by changing `mode="static"` to `mode="gltf"` at `app/models/[slug]/page.tsx:113`. No other page changes.
- [ ] **Step 4: Run `pnpm e2e`** — expected PASS.
- [ ] **Step 5: Commit** `feat(configurator): enable the 3D study on model pages`.

### Task 7: Record the decision and run the full gate

**Files:**
- Create: `docs/decisions/0013-gltf-configurator.md`
- Modify: `docs/state/PROGRESS.md`
- Test: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm e2e`, `pnpm build`, `pnpm lighthouse`, `pnpm lighthouse:mobile`

**Interfaces:**
- Consumes: all previous tasks.
- Produces: an ADR recording the light-form choice, the no-fake-car anti-goal, the GLB naming convention and why `GLTFLoader` is deliberately absent; a `PROGRESS.md` entry with commands and results.

- [ ] **Step 1: Write ADR 0013** (context, decision, consequences) and a `PROGRESS.md` entry describing the shipped slice and that real GLB loader wiring is the next slice.
- [ ] **Step 2: Run `pnpm lint && pnpm typecheck && pnpm test && pnpm e2e && pnpm build`** — all pass, with no new suppressions or skipped tests.
- [ ] **Step 3: Run `pnpm lighthouse` and `pnpm lighthouse:mobile`** against the production build; confirm all enforced budgets still pass and that Three.js is absent from the first-load bundle.
- [ ] **Step 4: Review the diff** against `develop` for unrelated changes, then commit `docs(configurator): record decision and verification`.
- [ ] **Step 5: Hand off** the branch for review/merge into `develop`; do not merge into `main` locally.
