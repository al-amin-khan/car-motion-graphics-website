# ART-DIRECTION - the VEYRA visual language

Quiet authority, precision, warmth under the surface. The site is a dark
studio: the car is lit, the room is not. Typography does most of the work;
imagery is the subject, never the decoration.

## The studio

- **Obsidian darkness** (`#0a0b0d`) is the default ground. Raised surfaces
  step up to ink and graphite; nothing is bright except the car and the type.
- **One accent: champagne.** It marks an index, a hairline rule, a selected
  state, a unit, the CTA. Imagery carries its own warm light; the UI never
  competes with it.
- **Hairlines, not boxes.** Structure is drawn with 1px graphite borders at
  40-60% opacity. Sharp corners; the button is a plaque, not a pill.
- **Generous negative space.** Full-bleed imagery, sections sized in viewport
  units, oversized type clipped by the viewport (the footer wordmark) - weight
  through scale, not through clutter.
- **Typography-led.** Large light headlines with tight tracking; Instrument
  Serif italic for the emotional line; wide-tracked uppercase micro-labels for
  the technical voice; tabular figures for every number.

## Voice in the frame

Short declarative copy, no exclamation marks, no feature lists, no wink.
"The quiet between 0 and 100." The car is the subject; the reader is a guest.
The full voice rules live in `docs/CONTENT.md` §1.

## Imagery

- **The car is shown as photoreal stills** - AI-generated stand-ins on a dark
  studio floor with a warm rim light, graphite bodywork, champagne highlights.
  Real photography swaps in later through the same `ImageRef` seam; nothing in
  the app knows the difference.
- **The prompt bible is `docs/CONTENT.md`.** Every image reuses the identical
  CRAFT / STUDIO / LIGHTING / PALETTE / NEGATIVE blocks, assembled per the
  recipe in §6, judged on a contact sheet (§8). Consistency comes from
  repetition, never from paraphrase.
- **SVG-first where line-work is the truth.** The wordmark is hand-drawn SVG;
  the Aerodynamics beat is a hand-authored technical profile
  (`public/media/technical/aeon-profile.svg`) scrubbed with stroke-dashoffset.
  Engineering moments are drawn, not photographed.
- **The documented fallback (ADR 0006).** If an image is missing or fails to
  load, the section keeps its plate, its atmosphere and its alt copy - never a
  broken image or a collapsed frame. When generation is unavailable entirely,
  WebGL atmosphere plus SVG technical silhouettes carry the page, with fewer
  color variants; the degradation is recorded, never silent.

## The wordmark

`components/brand/Wordmark.tsx` - monoline capitals, wide-tracked, drawn on one
coordinate system (cap height 56, constant 36-unit gaps, stroke 5,
`currentColor`).

- **Decorative by default** (`aria-hidden`). Pass `label` only when the mark
  itself must be announced; normally the surrounding link or heading carries
  the name "VEYRA".
- Scale it with a height utility, never by editing the geometry: `h-4` in the
  nav, `h-5` in the boot, `h-3` in the footer sitemap, the oversized clipped
  ghost in the footer, the blurred ghost in the Cabin.
- Never redraw, re-track or re-color it per section - context does that
  through `currentColor` and opacity.

## Composition rules

- 12-column grid, 1600px max width, 24/48px gutters. Full-bleed imagery breaks
  the grid; type stays on it.
- The car is centered or three-quarter; captions sit under a hairline, in
  micro-label type.
- Dark imagery only: no daylight, no white studio, no colorful backdrops, no
  badges or plates on the car (see the NEGATIVE block).
- Motion is part of the art direction - weighty, restrained, never bouncy. See
  `MOTION.md`.

## Off-brand by definition

A second accent color, bouncy or gimmicky motion, lorem-ipsum filler, a car
that looks different in every image, light-mode leftovers, marketing
superlatives with nothing behind them.
