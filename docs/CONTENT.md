# CONTENT - voice rules and image prompt bible

The single source of truth for copy tone and for how VEYRA imagery is generated.
Every generated image must be assembled from the fixed blocks below, verbatim.
Consistency comes from repetition, not from memory: copy the blocks, never
paraphrase them.

## 1. Voice rules (copy)

- Silent confidence. Short declarative sentences. No exclamation marks.
- Imperatives and nouns over adjectives: "Silence, in motion." / "Weight, removed."
- Never a feature list. A spec is a fact stated once, in tabular type.
- Avoid superlatives ("best", "fastest") unless a spec supports them.
- The car is the subject; the reader is a guest. No "you won't believe" energy.
- Champagne is the only accent; the copy never winks.

## 2. How imagery is made

- Tool: the environment's `generate_image` capability. Real photography replaces
  it later through the same `ImageRef` seam - nothing in the app knows the
  difference.
- Generation is not available in every environment. When it is missing, nothing
  is committed to `public/media/` and the site falls back per spec §13.1; the
  state and the fallback are recorded in ADR 0006 and `docs/state/PROGRESS.md`.
- Every model has a master hero (16:9) generated first. Every other image of
  that model passes the master hero as a reference image and reuses the model's
  identical description block, plus the identical STUDIO, LIGHTING, PALETTE and
  NEGATIVE blocks.
- Originals are generated outside git; web-sized derivatives are produced with
  `sharp` at exactly the dimensions declared in `content/models/*.ts`.
- Aspect ratios are requested in the prompt and enforced by cropping to the
  declared dimensions.

## 3. Fixed blocks (reuse verbatim)

### STUDIO

```
Dark photography studio, seamless obsidian-black background with a soft floor
gradient, no horizon line. The car sits on a matte dark floor with a faint warm
reflection beneath it. Nothing else in the frame.
```

### LIGHTING

```
Three-point studio lighting: a large soft overhead scrim, one warm champagne rim
light tracing the roofline and shoulder line from behind, a low cool fill from
camera left. Deep shadows, gentle falloff, no visible light stands, no lens flare.
```

### PALETTE

```
Palette: obsidian #0a0b0d background, graphite #1a1d21 bodywork, champagne #c8b48c
highlights, porcelain #f4f1ea speculars, mist grey #a7a9ac floor gradient.
```

### CRAFT (the VEYRA design language)

```
VEYRA design language: next-generation luxury electric car. Smooth closed
surfaces with no grille, a continuous light blade front and rear, flush glass,
precision panel gaps, large turbine-style wheels with champagne accents,
hand-finished graphite paint.
```

### NEGATIVE

```
Negative: no text, no lettering, no badges, no license plate, no people, no
photographer reflection, no extra wheels or doors, no distorted proportions, no
stretched or oval wheels, no cluttered background, no daylight, no white
background, no cartoon, no illustration, no oversaturation.
```

## 4. Per-model blocks

Each model has one exterior block and one interior block. They never change
between shots of the same model.

### Aeon - hypercar

```
VEYRA Aeon, a hypercar: very low and wide stance, mid-engine proportions, one
unbroken glass canopy from nose to tail, short front overhang, long rear deck,
rear diffuser, two seats.
```

```
Aeon cabin: two seats low and far apart, driver-centred, restrained dashboard
with one curved display, hand-stitched leather, champagne stitch accents.
```

### Lucent - executive sedan

```
VEYRA Lucent, an executive sedan: long low body, long hood, low glasshouse, a
fast roofline settling toward the tail, short rear deck, limousine wheelbase,
four doors.
```

```
Lucent cabin: five-seat executive interior, pale semi-aniline leather,
open-pore veneer, one wide central display, generous rear legroom.
```

### Meridian - luxury SUV

```
VEYRA Meridian, a luxury SUV: tall body over large wheels, long wheelbase, a
roofline running in one motion toward the tail, upright front, strong shoulder,
three rows.
```

```
Meridian cabin: three rows arranged like a room, captain's chairs in the second
row, deep carpets, light falling through a panoramic roof, warm veneer.
```

### Vesper - grand tourer

```
VEYRA Vesper, a grand tourer coupe: long hood, fast rear screen, low roof, wide
rear haunches, two-plus-two seating, two doors.
```

```
Vesper cabin: intimate and low, one sweep of glass above, semi-aniline leather
the colour of late daylight, driver-centred dashboard with analogue-feeling
dials.
```

## 5. Camera blocks

One camera block per slot type; reused across models so the lineup reads as one
shoot.

### HERO (16:9)

```
Front three-quarter view from a slightly low eye line, 35mm equivalent, the full
car in frame with breathing room, centered, 16:9 landscape composition.
```

### PROFILE (16:9)

```
True side profile, camera level with the car's midline, 70mm equivalent, the
full car in frame, 16:9 landscape composition.
```

### LINEUP (4:5)

```
Front three-quarter view, slightly elevated, 50mm equivalent, the full car
centered with generous headroom and floor, 4:5 portrait composition.
```

### DETAIL (4:5)

```
Close detail of the subject named below, shallow depth of field, 4:5 portrait
composition.
```

### INTERIOR (16:9)

```
Interior view from the rear seat looking forward, 24mm equivalent, 16:9
landscape composition.
```

### COLOR VARIANT (4:5)

```
Same car, same camera as the reference, front three-quarter view, 4:5 portrait
composition. Only the body paint changes: {COLOR NAME} ({HEX}).
```

## 6. Assembly recipe

Concatenate, in this order, separated by blank lines:

1. `CRAFT`
2. the model's exterior (or interior) block
3. `STUDIO`
4. `LIGHTING`
5. `PALETTE`
6. the slot's camera block
7. `NEGATIVE`

For a color variant, start from `COLOR VARIANT` (with the colour filled in) and
then append the same blocks. For an edit, pass the model's master hero as the
reference image; for a new view, pass the master hero as a style/subject
reference.

## 7. Asset inventory

Declared in `content/models/*.ts`; dimensions are exact.

| Slot | Path | Size |
|---|---|---|
| Hero | `/media/models/<slug>/hero-16x9.jpg` | 1600x900 |
| Gallery profile | `/media/models/<slug>/gallery-profile-16x9.jpg` | 1600x900 |
| Gallery detail | varies per model (wheel, rear seat, second row, cabin) | 1200x1500 |
| Gallery interior | `/media/models/<slug>/gallery-interior-16x9.jpg` | 1600x900 |
| Lineup panel | `/media/models/<slug>/lineup-4x5.jpg` | 1200x1500 |
| Color variants | `/media/models/<slug>/colors/<color-id>-4x5.jpg` | 1200x1500 |

Two color variants per model maximum. Drift risk grows with every variant; a
third is never worth the inconsistency.

## 8. Review protocol

- Every batch is judged side by side on a contact sheet in `docs/media-review/`
  before it is accepted.
- Drift criteria: silhouette, roofline height, wheelbase, wheel design, stance,
  greenhouse shape. A variant that drifts is regenerated once; if it still
  drifts, it is dropped and the reason is recorded in `docs/state/PROGRESS.md`.
- The car must read as the same object in every image of a model.
