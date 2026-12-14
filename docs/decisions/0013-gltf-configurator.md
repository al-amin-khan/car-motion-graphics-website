# 0013 - Light-form 3D configurator

Accepted 2026-12-14.

## Context

The approved design reserved a 3D GLTF configurator seam (`ConfiguratorMode = "static" | "gltf"`, spec §17/§12.5). Before this slice the mode existed but rendered no 3D scene, there was no GLB asset in the repository, and wheel choices were presentation-only. The feature needed to ship real interaction without breaking the anti-goal that a mediocre photoreal car reads cheap, and without putting Three.js on the first paint.

## Decision

- Ship an opt-in **light-form design study** (champagne line/ribbon geometry derived from the VEYRA line-work language) instead of a fake photoreal car. Paint hex, trim accent, and wheel line-form have visible 3D consequences.
- Keep the photographic crossfade as the default/static truth. The 3D stage mounts only after an explicit "View as 3D study" action.
- Gate the canvas with the existing capability rules: no wrapper/canvas under reduced motion or lite devices; WebGL failure falls back to a deterministic SVG of the same study; `CanvasHost` stays `aria-hidden` and gains only an explicit `interactive` opt-in.
- Define a data-only `Model3DAsset` contract with fixed names (`veyra_body`, `veyra_accent`, `veyra_wheel_fl/fr/rl/rr`) so a conforming GLB is a content-only change.
- When a conforming real GLB exists (`model3d.modelUrl`), load it with `GLTFLoader` and apply paint/accent to the named materials; when absent, keep the light-form study as the fallback. No DRACO/meshopt decoder is bundled because the shipped asset is uncompressed.

## Consequences

- Three.js remains off first paint and is loaded only on opt-in.
- The configurator is honest about what it is: a real model when a real asset exists, otherwise the abstract study.
- Real GLB support is content-driven (`model3d`), not a component rewrite.
- A small a11y fix was required after the first pass (visible button names used as accessible names; arrow-key handling added for rotation controls) and is covered by e2e.
- A hyperrealistic 360° image orbit (ordered frames) was added as a separate, no-WebGL view for models that provide `orbit` frames.

## Aeon integration review, 2026-12-14

Orbit mounts the selected still and its neighbours. It advances in discrete
steps because the studio photographs vary slightly in framing. Vertical
touch scrolling stays available. The GLB supports a full turn, while the
abstract study keeps its limited rotation.

The real model uses a local Three.js room environment for metallic reflections
and a feathered contact shadow. The viewer keeps the loaded scene across
paint, trim and wheel changes. A failed request displays a static sketch
with rotation disabled. The current asset contains Turbine geometry only.
Aero and Blade preview alloy finishes until separate wheel meshes exist.
