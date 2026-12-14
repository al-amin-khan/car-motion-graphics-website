# 0014 · Default 3D configurator across the lineup

Accepted 2026-12-14. Supersedes the opt-in and sketch fallback in ADR 0013.

## Decision

The owner requested an interactive car on every model page, visible without
an activation step and styled to match the studio photographs. The existing
Aeon GLB and three new Blender models share the same material names and wheel
anchors. The hero, gallery and Aeon's separate photographic orbit stay intact.

Render a paint photograph on the server. When Configure comes within one
viewport, a capable browser loads the viewer and the current car only. Keep
the photograph visible until the first 3D frame. Keep it permanently for an
absent asset, reduced motion, lite devices, missing WebGL or a loading error.
Only display rotation controls when the scene is ready. Preserve the
existing blocking hero handoff with `instant = false` for this segment.
The four routes remain prerendered. An intervening loading screen broke
the shared view transition in Chromium.

The local studio uses a filtered environment with warm and cool light panels,
clearcoat paint, tinted glass and a floor shaded from the wheel positions.
Drag by one stage width to rotate half a turn. The buttons turn 22.5 degrees.
The viewer spans the content width on desktop and reaches both edges on
phones. The controls sit below it. The camera frames a 3.2-unit car with
a horizontal span of 3.64 units at profile, moving closer at the ends of
the car with a minimum vertical span for taller models. The canvas renders
on demand and stops when rotation settles. Limit the larger interactive
canvas to 1.5 device pixels per CSS pixel. Decorative canvases retain
their original settings.

## Asset workflow

The new bodies use the proportions of the gallery side views and share
Aeon's turbine wheel construction. To regenerate one, run the following in
the project root with Blender 5.3 on PATH. Replace lucent with meridian or
vesper as needed. The command replaces that model's GLB in public/media.
Aeon retains its original GLB.

```sh
blender --background --factory-startup --python-exit-code 1 --python scripts/build_lineup.py -- lucent
```

These are interpretations of the studio images. Cabin details and body
surfaces differ from the stills. Aero and Blade preview an alloy finish on
the Turbine mesh. The assets are uncompressed and cost about 2.7–3.4 MB per
viewed car. No external lighting assets or decoder requests are needed.

## Verification

Run the asset contract unit tests and the configurator, lite, model-page,
handoff and accessibility browser tests. Compare the
[desktop previews](../media-review/configurator.jpg) with the studio heroes
and inspect the side and rear at phone width.
