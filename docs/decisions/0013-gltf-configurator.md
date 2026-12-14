# 0013 - Light-form 3D configurator

Accepted 2026-12-14.

## Context

The approved design reserved a 3D GLTF configurator seam (`ConfiguratorMode = "static" | "gltf"`, spec §17/§12.5). Before this slice the mode existed but rendered no 3D scene, there was no GLB asset in the repository, and wheel choices were presentation-only. The feature needed to ship real interaction without breaking the anti-goal that a mediocre photoreal car reads cheap, and without putting Three.js on the first paint.

## Decision

- Ship an opt-in **light-form design study** (champagne line/ribbon geometry derived from the VEYRA line-work language) instead of a fake photoreal car. Paint hex, trim accent, and wheel line-form have visible 3D consequences.
- Keep the photographic crossfade as the default/static truth. The 3D stage mounts only after an explicit "View as 3D study" action.
- Gate the canvas with the existing capability rules: no wrapper/canvas under reduced motion or lite devices; WebGL failure falls back to a deterministic SVG of the same study; `CanvasHost` stays `aria-hidden` and gains only an explicit `interactive` opt-in.
- Define a data-only `Model3DAsset` contract with fixed names (`veyra_body`, `veyra_accent`, `veyra_wheel_fl/fr/rl/rr`) so a future conforming GLB is a content-only change.
- Do **not** wire `GLTFLoader`/DRACO/meshopt in this slice because no conforming asset exists; unused decode code would add untested budget risk. Loader wiring is a follow-up slice when a real asset arrives.

## Consequences

- Three.js remains off first paint and is loaded only on opt-in.
- The configurator is honest about what it is (a design study), matching the brand's restraint rule.
- Real GLB support is blocked only on asset supply, not on component structure.
- A small a11y fix was required after the first pass (visible button names used as accessible names; arrow-key handling added for rotation controls) and is covered by e2e.
