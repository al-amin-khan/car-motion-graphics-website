# 0011 · Scroll control and the Aeon flow study

Accepted 2026-12-13. Refines ADRs 0003, 0007 and 0010.

## Context

The model track kept moving after the wheel eased to a stop. A 300 px
wheel input took about 1.13 s to settle within 2 px of its target in local
Chromium. The two layers of smoothing made fine adjustments hard. The
technical drawing also needed a sense of travel between outline and finish.

## Decision

Keep one Lenis instance on the existing GSAP ticker. Wheel input uses a
0.21 lerp. The pinned timelines follow scroll directly. Native range inputs
seek within the current trigger's measured start and end, cancelling any
pending movement. Named views use a short, interruptible glide. The page
remains the source of position for touch, pointer, keyboard and wheel input.

The Aeon card uses the existing 1200 × 420 profile. Its approach draws the
body. The pin takes 2.1 viewport heights. The road and airflow move by the
same distance, which also determines wheel rotation in radians via distance
divided by radius. The camera catches up and the aligned studio image wipes
across the drawing. Reversing the scroll reverses the whole sequence.

## Consequences

SVG strokes incur some paint work. Reuse the spokes and streamlines with
`use`, measure lengths only during setup, and drive the whole study from
scroll with no continuous timer or React renders on each frame. Reuse the
existing photograph. Keep WebGL contexts warm but switch continuous canvases
to demand rendering offscreen. The home header uses a denser gradient to
avoid sampling a moving backdrop for blur. While scrolling, pause and fade
the full-screen grain. Restore it once the page settles. In isolated tests
these two overlays cost more frame time together than the new SVG paths.

Set up pins during hydration so that document geometry and deep links
remain stable. Batch SVG measurements before writing styles. Arm unpinned
home reveals once on approach using the existing viewport observer. This
keeps their layout reads out of startup and the underlying content readable
if the observer is unavailable.

Lite and reduced-motion visitors get the fully drawn profile with all
annotations. Only lite retains the lineup pin.

Run `tests/e2e/technical.spec.ts` for reversibility, rail input, and static
content. Recheck wheel settling and frame timing separately from Lighthouse,
which measures page load.
