# VEYRA 3D Configurator - Design Document

- Date: 2026-12-14
- Status: APPROVED by the user (2026-12-14)
- Parent intent: `docs/intent/2026-12-12-veyra-brand-site.md` (locked)
- Parent design: `docs/superpowers/specs/2026-12-12-veyra-brand-site-design.md` (approved)
- Branch: `feature/gltf-configurator`, based on `develop`, isolated worktree.

## 1. Intent and why

The approved design reserves a seam for a rotating 3D configurator (§17, §12.5)
and types it as `ConfiguratorMode = "static" | "gltf"`. Today both modes render
the same photograph crossfade: there is no GLB/GLTF asset in the repository and
no wheel data in the content model. The user wants to take up that deferred
feature now, with one non-negotiable condition: nothing may look cheap.

The purpose of the feature is to make the "Make it yours" section a genuine
interaction — a configuration you can turn and inspect — while keeping VEYRA's
photoreal imagery as the truth of the car.

## 2. Goals

- Make `mode="gltf"` a real, opt-in 3D experience on every model page.
- Keep `mode="static"` and today's photographic crossfade exactly as it is.
- Give paint, trim and wheel choices a visible consequence in 3D, using the
  real values already in the content model.
- Load Three.js/R3F only when a visitor opts in, keeping it off first paint.
- Provide a first-class static path for reduced motion, lite devices and no
  WebGL, with no dead control or empty plate.
- Define an asset contract so real GLBs can replace the stand-in with no
  component changes.

## 3. Non-goals

- Commerce, checkout or a saved configuration (out of scope in the intent).
- Accounts.
- Replacing the approved photographic imagery with 3D renders.
- Authoring a photoreal procedural car. The approved design explicitly rejects
  this: a mediocre sculpted car reads cheap instantly (§7.1, §4).

## 4. Anti-goals

- A wobbling low-poly "car" presented as the product.
- Auto-spinning turntables, bounce/elastic easing, snappy camera moves.
- A canvas that swallows clicks or traps keyboard focus.
- WebGL in the first-load bundle or on a lite device.

## 5. Constraints

- Next.js 16.5.1 App Router; server components render content, motion lives in
  client islands. Verify any Next/React/Three API against current docs before
  coding (`npx ctx7@latest`, and `node_modules/next/dist/docs/` as AGENTS.md
  requires).
- House motion rules: expo/power-out easing only, transform/opacity, at most
  two focal motions, no animation of layout properties.
- `CanvasHost` already mounts lazily, clamps DPR to 2, disposes on unmount and
  stands down under reduced motion / `deviceLite()`. It currently forces
  `pointer-events: none` and is `aria-hidden`; an interactive viewer must make
  pointer access explicit without weakening the shared host's default.
- Colour hex values are real (`ColorOption.hex`); trims carry price deltas;
  wheels are currently a presentation-only local array in `ConfigPreview`.
- Performance budgets from the approved design (§15) remain enforced.
- Every meaningful change updates `PROGRESS.md`; architecture choices get an
  ADR. Conventional commits, one milestone slice per commit.

## 6. Approaches considered

1. **Real GLB supplied by the owner.** Best possible fidelity, true paint and
   wheel swaps. Blocked: no asset exists, and a generic third-party EV would
   break a fictional marque's consistency and carry licence risk.
2. **Abstract light-form stand-in behind a GLB contract (chosen).** A precise,
   intentional 3D *design study* — a champagne light ribbon following each
   model's silhouette, with real wheel line-forms — rendered on an obsidian
   stage. It is explicitly a study, never a fake car render, so it cannot
   "fail" at realism. Paint, trim and wheels have visible 3D consequences. The
   same stage loads a real GLB when one is dropped into the contract.
3. **Licensed third-party EV model as stand-in.** Real 3D immediately, but
   brand mismatch and licence/weight cost; rejected on quality grounds.
4. **2.5D image turntable.** Lowest risk, but not a 3D configurator; rejected
   as a half-measure.

Choice: **2**. It is the only option that ships real interaction now, respects
the anti-goal, and keeps the reserved seam intact. The owner delegated the
approach decision with the instruction to hold the quality bar.

## 7. The chosen design

### 7.1 Two modes, one component boundary

`ConfigPreview` keeps `mode?: ConfiguratorMode` with `mode="static"` as the
default and the server-rendered truth. When `mode="gltf"`, a client-only toggle
is added inside the section: **"View as 3D study"**. Activating it swaps the
photographic stage for the 3D stage; the controls, price and summary stay in
place and keep working. No canvas exists until that click.

### 7.2 The 3D stage

A single art-directed geometry definition, parameterised by segment, produces
a thin extruded light ribbon that traces the car's key lines (roof apex,
shoulder, wheel arcs). It is derived from the same line-work language as
`public/media/technical/aeon-profile.svg`, not from a claim of photorealism.
Segment parameters (length, height, apex position, wheel radius/spacing) give
each of the four models a distinct but consistent silhouette.

- Material: obsidian body with a champagne emissive edge; `ColorOption.hex`
  drives the edge tint so paint selection is honest and visible.
- Wheels: three distinct line-forms (turbine, aero, blade) built from the same
  geometry utility; wheel choices become real 3D geometry.
- Trim: drives a secondary accent (e.g. one light blade), keeping the existing
  price behaviour untouched.
- Stage: obsidian floor, a soft champagne pool of light, the site's global
  grain, DPR clamped to 2. No HDRI, no post-processing chain.
- Interaction: pointer drag rotates within a bounded range with damped inertia
  (expo-out, no bounce); arrow keys on a labelled DOM control rotate one step
  at a time; no auto-spin. Keyboard controls live in real HTML outside the
  canvas, which stays `aria-hidden`.

### 7.3 Reduced motion and lite devices

Under `useReducedMotion()` or `useDeviceLite()` the toggle is not rendered: the
photographic stage is the final state, exactly as today. If WebGL fails after
activation, the viewer falls back to a deterministic SVG of the same light
study (the pattern already used by `LightField`) and keeps the controls live.

### 7.4 Asset contract

`Model3DAsset` is an optional field on `CarModel` (CMS-shape friendly):

```ts
interface Model3DAsset {
  /** Contract version, so a future asset revision is explicit in content. */
  version: 1;
  /** Model GLB. When absent, the light-form study is the stand-in. */
  modelUrl?: string;
  /** Wheel GLBs keyed by the same ids the static preview uses. */
  wheels?: Record<string, string>;
}
```

**Scene convention (my call, made to keep the swap data-only):** a conforming
GLB names its paintable body material `veyra_body`, its accent material
`veyra_accent`, and its four wheel anchor nodes `veyra_wheel_fl`,
`veyra_wheel_fr`, `veyra_wheel_rl`, `veyra_wheel_rr`. The viewer reads those
names, never model-specific hard-coded indices. A wheel GLB is attached at each
anchor with the same transform the placeholder wheel had. Because the names are
part of the asset contract rather than the components, swapping in a real GLB
later changes content and asset files only.

This slice implements the light-form stand-in and the contract; it does **not**
wire `GLTFLoader` (or DRACO/meshopt decode), because no conforming asset exists
and adding an unused loader path would put untested decode/loading code into the
budget. That wiring is a separate slice when a real asset arrives.

### 7.5 Files and slices

- `content/models/types.ts` - optional `model3d` field (data-only).
- `lib/configurator/` - asset contract helper, segment parameters, light-form
  geometry, wheel geometry, deterministic SVG fallback.
- `components/webgl/CanvasHost.tsx` - narrow `interactive` prop enabling
  pointer events, default behaviour unchanged.
- `components/model/Configurator3D.tsx` - lazy R3F scene + DOM keyboard
  controls; dynamically imported by `ConfigPreview`.
- `components/model/ConfigPreview.tsx` - opt-in toggle, stage switch, fallback.
- `app/models/[slug]/page.tsx` - pass `mode="gltf"`.
- `docs/decisions/0013-gltf-configurator.md`, `docs/state/PROGRESS.md`.
- Tests: unit for parameters, asset contract and fallback/reduced-motion
  rendering; Playwright for opt-in activation, no canvas before click or under
  reduced motion/lite, keyboard rotation, price behaviour, 320px, axe scan.

## 8. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Light-form reads as a cheap fake car | It is explicitly a line study; no photoreal claim, one authored geometry, house palette, weighty bounded motion. Review in browser at 1440/390 before committing visuals. |
| Bundle growth | Dynamic import on click; Three.js/R3F stay off first paint; re-run Lighthouse budgets. |
| Pointer events / focus | Explicit `interactive` opt-in on `CanvasHost`; keyboard controls in DOM; canvas stays `aria-hidden`; axe + keyboard e2e. |
| Asset later differs from stand-in | The contract is data-only and the viewer is driven by it; a GLB changes content, not components. |

## 9. Decision on assets (my call)

No real GLB exists in the repository, and a generic third-party car would
breach the marque's consistency and the anti-goal. Therefore this slice ships
the light-form study only, with the data-only contract defined above. The
builder check's one open question — whether a GLB would be supplied — is
resolved as **no, not in this slice**; the naming convention is now written into
§7.4 so that a later supply genuinely is a content-only change.

If the owner has a conforming VEYRA GLB, send it and I will add the loader and
decode slice on top. Until then the light-form study is what ships —
deliberately, not as a placeholder that pretends to be a car.
