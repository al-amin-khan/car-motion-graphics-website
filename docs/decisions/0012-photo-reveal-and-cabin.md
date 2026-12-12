# 0012 · Gradual bodywork reveal and cabin framing

Accepted 2026-12-13. Revises the timing in ADR 0011.

## Context

At 1846 × 976 the previous photograph transition occupied 369 px of travel.
Its acceleration concentrated most of the change in the middle of the wipe.
A 240 px scroll moved it from 16% to complete. The cabin's automatic width,
16:9 aspect ratio and height cap left a 250 px empty strip on the right.

## Decision

Retain the opening drawing and wind tunnel timing. Give the photograph
0.8 timeline units of linear travel and a 0.06 unit hold. Each unit spans
2.1 viewport heights with a floor of 1680 px. The reveal therefore has at
least 1344 px of travel. A feathered diagonal mask and a moving reflection
pass across a stationary, aligned pair of images. The rail, buttons and
wheel share the same pin. Page-wide input sensitivity stays unchanged.

Keep only the cabin heading and caption within the content width. Give
the image frame an explicit full width and center its landscape crop.
The steering wheel sits naturally left of the console. On narrow screens,
use the wheel as the focal point. Open the aperture before the camera
settles so both sides are visible together.

## Verification

The technical browser tests sample forward and backward wheel movement
and check both cabin edges at phone, desktop and ultrawide sizes. Check
frame pacing on the photographic sweep because moving a mask can incur
paint work. Reduced motion and lite mode retain their static presentation.
