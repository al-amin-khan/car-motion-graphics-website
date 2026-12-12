# 0010 · Image-led home sequence

Accepted 2026-12-13

The homepage originally constrained its 16:9 image to 48svh in width. At
1440 × 900 this gave the Aeon only 432 pixels of stage width, and the
navigation pushed the scroll cue below the viewport.

## Decision

Keep the approved model photographs and place the first one on a viewport
stage. Only the initial Aeon image is preloaded. The two buttons request
another photograph on demand and keep the current model and link in place
until the new image loads or its fallback is ready. There is no timed rotation.

The entrance draws the Aeon lamp. The scroll timeline moves the camera
and raises a model name behind a sky mask specific to each roofline. Both
overlays share the master image coordinates. The home stage and the lineup
can show the same car, so studio sources use a separate view transition name.
The destination selects the name recorded for the clicked source.

The wheel detail leads into the lineup. The technical drawing, side profile
and cabin return to Aeon. The photo reveal uses the same coordinate transform
as the profile SVG. The last light field follows two quadratic curves shared
by the static SVG and the moving shader. All extra scroll choreography
respects the device tiers in ADR 0009.

## Consequences

Changing the master framing requires checking the lamp path and sky masks
in Arrival. Replacing the Aeon side image requires updating the technical
SVG and the aligned crop in AerodynamicsStage together. The gallery order
for Aeon is profile, wheel detail, cabin. No new image files, motion packages
or video downloads are required.
