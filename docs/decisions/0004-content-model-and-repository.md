# 0004 - Content model and car repository

- Date: 2026-12-12
- Status: Accepted

## Context

Task 4 builds the typed data layer every page reads from. The design (spec §13)
puts content behind a `CarRepository` interface so a CMS adapter can replace the
local files later without touching components, and reserves the CMS swap as a
future seam (spec §17). Car imagery does not exist yet (it arrives in Task 8), so
image references must be planned paths already carrying real alt text and known
dimensions.

## Decision

- **Schema as specified.** `content/models/types.ts` defines `CarSegment`
  (`hypercar | sedan | suv | gt`), `ImageRef` (`src`, `alt`, `width`, `height`),
  `Spec`, `ColorOption`, `Trim` and `CarModel` exactly as in spec §13. Files are
  declarative data only - no JSX, no layout concerns - so a CMS can reproduce
  the shape field for field.
- **Planned media paths now.** Every `ImageRef.src` is site-relative under
  `/media/models/<slug>/` (hero, gallery, `colors/<id>`), with meaningful alt
  text and 16:9 / 4:5 dimensions matching spec §13.1, so `next/image` can reserve
  space before the images exist.
- **Repository semantics.** `LocalCarRepository` (exported as `localCars`):
  - `list()` returns a fresh array sorted by `order` (the data file's order is
    never trusted implicitly);
  - `bySlug()` returns `null` for an unknown slug;
  - `next()` follows lineup order and cycles from the last model to the first;
    an unknown slug resolves to the first model, since the return type is
    non-nullable.
- **Lineup.** Four models with `order` 1-4: Aeon (hypercar), Lucent (sedan),
  Meridian (SUV), Vesper (GT). Each has 3 colors, 3 trims, key and performance
  specs, a gallery, and story paragraphs.

## Consequences

- A `CmsCarRepository` only has to satisfy `CarRepository`; no page changes.
- Unit tests (`tests/unit/cars.test.ts`) enforce the contract and data
  completeness (>= 2 colors, >= 3 trims, non-empty specs/story, alt text and
  media paths per model), so a content edit cannot silently break a page.
- Image paths are placeholders until Task 8 generates the assets; swapping
  extensions or crops there is a content-only change.
