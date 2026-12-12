# 0006 - Media assets: prompt bible, lineup slot, and the imagery fallback

- Date: 2026-12-12
- Status: Accepted (imagery generation deferred)

## Context

Task 8 owns the visual identity: the prompt bible, the SVG wordmark, and the car
imagery every cinematic section displays. The environment's `generate_image`
tool exists, but every reachable image model failed at call time:

- OpenCode API (`gemini-nano-banana-3`, `seedream-5.5`): the account balance is empty.
- Cloudflare Workers AI (FLUX): the provider has no `accountId` configured.
- OpenRouter (FLUX 3.1): the account has never purchased credits.

Spec §13.1 requires that generation being unavailable degrade gracefully and be
documented, never silent. Real photography is a later swap-in through the same
`ImageRef` seam.

## Decision

- **Prompt bible first.** `docs/CONTENT.md` holds the fixed blocks (CRAFT, STUDIO,
  LIGHTING, PALETTE, NEGATIVE, camera blocks, per-model exterior/interior blocks)
  and the assembly recipe. Every image of a model reuses the identical blocks.
- **Inventory aligned with the plan.** `CarModel` gains `lineup: ImageRef`
  (4:5 portrait, 1200x1500) for the home lineup panels, and each model keeps at
  most two color variants - drift risk grows with every variant.
- **No placeholder binaries.** When generation is unavailable, nothing is
  committed to `public/media/`. Pages must rely on the `ImageRef` metadata
  (width/height reserve layout, alt text stays readable) and degrade visually.
- **When generation becomes available:** master hero per model first, then
  derive gallery, lineup and color variants by passing the hero as a reference
  image with the identical blocks, downscale with `sharp` to the declared
  dimensions, and judge every batch on a contact sheet in `docs/media-review/`.
- **Fallback while blocked:** WebGL atmosphere plus SVG technical silhouettes
  (spec §13.1), with no per-color hero crossfade.

## Consequences

- The motion sections can be built and reviewed against the documented fallback;
  no component changes when real imagery lands.
- A content edit is all it takes to regenerate an asset - paths, alt text and
  dimensions are already in `content/models/*.ts`.
- The contact-sheet review protocol lives in `docs/CONTENT.md` §8.
