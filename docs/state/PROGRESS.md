# PROGRESS

Living state of the VEYRA brand site. Update this file in every meaningful commit.

## Where we are

- 2026-12-14 · Review fixes on `feature/luxury-svg-scenes` from `develop`.
      CI now enforces the axe scan and all Lighthouse category budgets. The
      reserve form is managed by React Hook Form in a two-column,
      progress-cued layout; whitespace-only names are rejected. The site URL
      is validated as a bare origin, the home page guards an empty lineup,
      reduced motion no longer flashes the boot curtain or the pinned lineup,
      and the car handoff no longer stacks a page reveal or stretches the
      fallback image. Full gate green: lint, typecheck, 97 unit tests,
      91 Playwright tests and production build. Pushed as six commits; PR #3
      (the four vector scene plates) still awaits review.

- 2026-12-13 · Release. The model contact sheet was reviewed and approved:
      28 plates across four models, with consistent silhouette, roofline,
      wheelbase, stance, glasshouse and wheel design between each pair of
      paints, and legible three-row interiors. The release PR was merged on
      the remote into `main` (merge commit `bf1b4ef`) after the Quality gates
      check passed, and the annotated tag `v1.0.0` was pushed pointing at that
      commit. A GitHub Release for `v1.0.0` was published from that tag.
      No changes to the deployment branch were made locally.

- 2026-12-13 · Homepage revision on `feature/home-cinematography` from
  `develop`. The Aeon opens at studio scale and the four models can be
  explored directly from the first screen. The lineup and Aeon flow study
  have precision scroll controls. See ADRs 0010–0012 and the verification
  entry below. No changes to the release branch or deployment.

- Phase: M0 foundation - Next.js scaffold (Task 1), design tokens,
  fonts, global styles + unit-test runner (Task 2), the motion runtime (Task 3),
  the content model + car repository (Task 4), the shared UI primitives
  (Task 5), the site chrome (Task 6: nav, footer, 404) and the QA pipeline
  (Task 7: typecheck, Playwright e2e, Lefthook gates, CI workflow, Lighthouse
  budgets) landed. M0 is complete. In M1 the SVG wordmark and all 28 model
  images landed (Task 8, ADR 0006) and the WebGL foundation (Task 9: lazy
  `CanvasHost`, `GrainField`, device tiers - ADR 0007) is in place. M2 opened
  with the home showpiece's first two beats: the boot sequence and the Arrival
  hero (Task 10); the Manifesto and the Lineup followed (Task 11), the
  technical beats - Aerodynamics, the Cabin and Performance - followed
  (Task 12), and the Light Field and the Invitation closed M2 (Task 13). The
  home page is complete. M3 opened with the Models index (Task 14), the
  model detail pages followed (Task 15), the spec grid + configuration
  preview landed on them (Task 16), the car handoff page transitions
  closed the M3 motion story (Task 17), the Marque and Reserve pages
  opened M4's secondary pages (Task 18), and the SEO surface (Task 19:
  per-route metadata, JSON-LD, sitemap and robots) closed M4.
  M5 opened with the performance pass (Task 20): the Three.js and Motion
  chunks are off the first load, the grain is CSS, device tiers are scored
  and the Lighthouse budgets are enforced. The accessibility pass (Task 21)
  followed: the axe scan covers every public route and the reduced-motion
  home walkthrough. The final QA and deployment readiness pass (Task 22)
  closed M5: the README now documents the real project, Lighthouse asserts on
  the median of three runs, and the viewport x reduced-motion walkthrough is
  recorded. The build is release-ready; the tag is not cut yet.
- Intent: CONFIRMED and locked (`docs/intent/2026-12-12-veyra-brand-site.md`).
- Design: APPROVED (`docs/superpowers/specs/2026-12-12-veyra-brand-site-design.md`).
- Branching: `main` = deployment only (locally guarded), `develop` = integration.

## Done

- [x] Interview with the user: brand, audience, scope, motion core, stack decided.
- [x] Intent document written and committed.
- [x] AGENTS.md seeded (read order, quality bar, commit discipline).
- [x] Git repository initialized; docs committed.
- [x] Professional git tooling: Lefthook hooks + Cocogitto conventional commits,
      `.gitattributes` (LF), `.editorconfig`, commit template.
- [x] Builder check on the design; imagery pipeline question resolved.
- [x] Design approved by the user.
- [x] Branch model: `develop` created; local guards block commits/pushes on `main`
      (verified: a test commit on `main` was rejected by the hook).
- [x] Implementation plan committed; execution method: subagent-driven.
- [x] M0 Task 1: Next.js app scaffolded at the repo root (Next 16.5.1, React 19.3.1,
      Tailwind v4.3.3, Turbopack) and `pnpm build` passes.
- [x] M0 Task 2: design tokens in `app/globals.css` (Tailwind v4 `@theme`) mirrored in
      `lib/motion/tokens.ts`; Geist + Instrument Serif via `next/font`; global styles;
      Vitest unit-test runner (`pnpm test`) with the first token test.
- [x] M0 Task 3: motion runtime - GSAP (`registerGsap()`: ScrollTrigger once, expo.out
      defaults), Lenis smooth scroll driven by the GSAP ticker, and
      `ReducedMotionProvider` + `useReducedMotion()` (Lenis disabled entirely under
      reduced motion). Wired in `app/layout.tsx`.
- [x] M0 Task 4: content model (`content/models/types.ts` + four model data files)
      and the `CarRepository` seam (`lib/cars.ts`, `localCars`), with planned media
      paths and alt text for the imagery that arrives in Task 8. ADR 0004.
- [x] M0 Task 5: shared UI primitives (`components/ui/`): `Button` (solid/ghost,
      `asChild` without a runtime dependency), `SectionLabel`, `Stat`, `SpecRow`,
      `ColorSwatch` (real button, `aria-pressed`, Enter/Space activation). Test-first
      in `tests/unit/ui-primitives.test.tsx`.
- [x] M0 Task 6: site chrome - `Nav` (text wordmark, Models / Marque / Reserve,
      mobile disclosure with `aria-expanded` / `aria-controls`), `Footer`
      (sitemap, legal line, oversized clipped wordmark), `app/not-found.tsx`
      ("The road ends here."), skip link and nav/footer wired in the root
      layout, and a minimal home placeholder replacing the starter page.
      Test-first in `tests/unit/chrome.test.tsx`.
- [x] M0 Task 7: QA pipeline - `pnpm typecheck` (`next typegen && tsc --noEmit`),
      `pnpm e2e` (Playwright: smoke spec for `/` + the 404 route, axe spec tagged
      `@a11y`), Lefthook pre-commit lint + typecheck and pre-push unit tests,
      `.github/workflows/ci.yml` (PRs to develop/main: install, lint, typecheck,
      test, build, e2e, axe and Lighthouse as soft gates), Lighthouse budgets in
      `lighthouserc.json`. ADR 0005.
- [x] Task 8 completed the SVG wordmark, prompt bible and model imagery (ADR 0006).
      The built-in image generator produced four master heroes, then six views
      per model using the corresponding master. Sharp 0.35.6 compressed 28 JPEGs
      under `public/media/models/`. The 12 landscape images were reduced to
      1600x900 and the 16 portraits enlarged from 1122x1402 to 1200x1500.
      Verified all paths and dimensions against `content/models/*.ts`. Each file
      decoded successfully and had a unique hash. Originals remain outside Git.
      Review [the heroes](../media-review/heroes.jpg) and
      [all 28 images](../media-review/contact-sheet.jpg). The first Meridian
      interior obscured the seating layout. Its replacement shows all three
      rows. Both paints per model passed comparison for silhouette, roofline,
      wheelbase, stance, glasshouse and wheel design. No variants were dropped.
- [x] Task 9: WebGL foundation - `CanvasHost` (IntersectionObserver lazy mount,
      DPR clamped to 2, shared GL options, no canvas under reduced motion /
      `deviceLite()`), `GrainField` (full-screen grain shader at ~0.06 opacity,
      12 fps, pointer-events-none; static SVG grain under reduced motion),
      `deviceLite()` in `lib/motion/device.ts` (tunable in Task 20) and
      `lib/webgl/renderer.ts` (shared renderer config + shaders). Wired in
      `app/layout.tsx`. `@types/three` added. Test-first in
      `tests/unit/canvas-host.test.tsx`. ADR 0007.
- [x] Task 10: home showpiece beats 1-2 - `Boot` (SVG wordmark stroke draw,
      champagne progress rule, tabular percentage; 1.4s max, skippable, never
      rendered under reduced motion), `MaskText` (hand-rolled line-mask reveal -
      no paid SplitText dependency), `Arrival` (pinned two-viewport hero: plate
      wipe-in, headline parallax-out, rising floor light) with the WebGL
      `LightSweep` plane driven by the pin's scroll progress. The plate keeps
      the layout and alt text if the hero fails to load (ADR 0006).
      Test-first in `tests/e2e/hero.spec.ts`.
- [x] Task 11: home showpiece beats 3-4 - `Manifesto` (full-bleed type
      statements, word-mask reveals scrubbed to scroll, alternating sans and
      serif italic) and `Lineup` (pinned horizontal track: one panel per model
      with index, name, segment and one stat, each panel linking to
      `/models/[slug]`, hover light sweep, keyboard focus scrolling the pin to
      the focused card). `MaskText` grew `split="word"` and `trigger="scroll"`
      instead of duplicating the mask logic. The pin distance is the track's
      measured overflow, never a hardcoded number; reduced motion stacks the
      panels with no pin. Test-first in `tests/e2e/lineup.spec.ts`.
- [x] Task 12: home showpiece beats 5-7 - `Aerodynamics` (a hand-authored
      technical profile `public/media/technical/aeon-profile.svg`, inlined at
      render so ScrollTrigger can scrub its stroke-dashoffset draw-on in group
      order - body, glass, wheels, details - with annotation callouts fading in
      on the pin), `Cabin` (a clip-path reveal over real depth layers: the
      interior image slot over a cabin line study as mid, a warm gradient and
      moving light shaft, a blurred wordmark ghost and vignette as foreground)
      and `Performance` (tabular figures scrubbed up through the
      `formatCounter`/`parseSpecNumber` helper - fixed decimal width, grouped
      thousands, power-out easing, never spinning). If the interior fails to
      load, the Cabin shows the declared alt copy over the study (ADR 0006).
      Test-first in `tests/unit/performance-counter.test.ts`, with
      `tests/e2e/technical.spec.ts` covering the pin/draw, the clip-path
      opening, the counter targets, the reduced-motion final states and a
      320px overflow check.
- [x] Redrew the [Aeon technical profile](../../public/media/technical/aeon-profile.svg)
      against the [gallery side view](../../public/media/models/aeon/gallery-profile-16x9.jpg).
      The canopy, light blades, sill and diffuser follow the reference. Both
      ten-blade wheels share one drawing and sit on a common ground line.
      The SVG parses as standalone XML and retains the 1200 × 420 viewBox and
      all four draw groups. Verified the overlay and the Chromium scroll
      sequence, reduced motion and narrow layout in `tests/e2e/technical.spec.ts`.
- [x] Task 13: home showpiece beats 8-9, closing M2 - `LightField` (a Three.js
      `Points` field of champagne light streaks mounted through `CanvasHost`;
      the shader derives every particle from a seeded attribute, integrates
      travel distance so speed changes never jump, and accelerates with the
      section's ScrollTrigger velocity, damping back to idle when the scroll
      stops; particle count scales with viewport area; no car geometry) and
      `Invitation` (the closing act above the footer's viewport-clipped
      wordmark: masked "Silence, reserved." headline, a scrubbed champagne rule
      and the "Reserve yours" CTA to `/reserve`). Both carry a static
      composition where the canvas cannot run (reduced motion, lite devices):
      a deterministic SVG streak field. Test-first in
      `tests/e2e/light-field.spec.ts`.
- [x] Task 14: M3 opened with the Models index - `app/models/page.tsx` (a
      server component: typographic header, count, and the editorial
      12-column grid with an asymmetric rhythm) and
      `components/model/ModelCard.tsx` (the client island: `next/image` hero
      from the declared `ImageRef` with the alt-caption fallback, composite-only
      hover - image scale 1.02, arrow translate - and reduced-motion parity).
      Fixed `CanvasHost` on the way: R3F's wrapper div hard-codes inline
      `pointer-events: auto`, so the fixed grain canvas was swallowing every
      click on the site; the host now overrides it to `none`. Test-first in
      `tests/e2e/models-index.spec.ts` (cards and hrefs, slug navigation,
      keyboard order, reduced-motion hover, 320px) plus a pointer-events unit
      assertion in `tests/unit/canvas-host.test.tsx`; `/models` joined the axe
      scan.
- [x] Task 15: the model detail pages - `app/models/[slug]/page.tsx` (one
      static route per model from `generateStaticParams`, `notFound()` for
      unknown slugs, per-model metadata with the hero as OG image),
      `components/model/ModelHero.tsx` (the plate with the name set huge,
      segment, price-from, thesis and the four-value key spec strip; plate
      wipe-in and a gentle scroll parallax) and `components/model/Gallery.tsx`
      (three editorial plates with parallax and captions). Every plate reserves
      its declared aspect ratio and keeps its alt copy when an image fails
      (ADR 0006); reduced motion keeps every state final. The models-index
      navigation test now asserts the real detail page, and `/models/aeon`
      joined the axe scan. Test-first in `tests/e2e/model-page.spec.ts`.
      Note: under Cache Components an unknown slug is a soft 404 (the 404 UI
      plus a noindex tag on a streamed 200), as Next documents; a hard 404
      would need a Proxy-level slug check.
- [x] Task 16: specs and configuration preview - `components/model/SpecGrid.tsx`
      (the performance figures as a semantic `<dl>`: `dt` label, `dd` tabular
      value, champagne unit, one CSS-only hairline flourish; a server
      component) and `components/model/ConfigPreview.tsx` (the client island:
      stacked paint layers crossfaded by opacity, `ColorSwatch` selection,
      trim radios driving `priceFrom + priceDelta` as USD, a three-option
      wheel list, and the `ConfiguratorMode` seam - `"static"` today,
      `"gltf"` reserved, no canvas in either). A missing colour variant keeps
      the plate's declared aspect ratio and its alt copy (ADR 0006); the
      crossfade is `motion-reduce` aware. Wired into `/models/[slug]` after the
      gallery. Wheel options are presentation-only local data until the GLTF
      configurator owns real wheel geometry. Test-first in
      `tests/unit/config-preview.test.tsx`.
- [x] Task 17: the car handoff and page transitions - `lib/motion/geometry.ts`
      (`measure`/`isMeasurable`: the one geometry utility both handoff paths
      share), `components/motion/CarHandoff.tsx` (records the car's source rect
      at click time; when the browser supports View Transitions the car image
      is paired with React `<ViewTransition>` across the App Router navigation
      - no Next config flag exists in Next 16 - otherwise a Framer Motion
      overlay flies the hero from the source rect to the measured hero rect;
      reduced motion opts out entirely) and
      `components/motion/PageTransition.tsx` (the keyed, opacity-only page
      reveal, armed by internal link clicks so a fresh load never fades under
      an accessibility scan). `components/model/NextModel.tsx` closes each
      model page with the cyclic next car as another handoff source, and the
      hero skips its entrance wipe when a handoff is arriving so the traveling
      car lands on a settled page. Test-first in `tests/e2e/handoff.spec.ts`
      (both paths: a `startViewTransition` counter for the morph, a mocked-away
      API plus the overlay's landing rect for the fallback; reduced motion and
      the cyclic next-model link) and `tests/unit/geometry.test.ts`.

- [x] Task 18: M4's secondary pages - `app/marque/page.tsx` (the brand story
      and the three design principles as long-form editorial copy: a server
      component whose only client islands are `MaskText` line reveals, with
      serif italic pull quotes, generous space and one accent) and
      `app/reserve/page.tsx` (a server component reading `localCars.list()`
      and handing the model options to
      `components/reserve/ReserveForm.tsx`, the client island: name, email,
      model select and message with the browser's native constraint
      validation enhanced with brand messages, `aria-invalid`, errors linked
      by `aria-describedby`, a focused error summary whose links focus each
      offending field, and a static confirmation state after a valid submit -
      no backend, `submitReservation` is the documented seam) plus the
      concierge contact details. Test-first in `tests/e2e/reserve.spec.ts`;
      `/marque` and `/reserve` joined the axe scan.
- [x] Task 19: the SEO surface - `lib/seo.ts` (the single origin `SITE_URL`
      from `NEXT_PUBLIC_SITE_URL`, `absoluteUrl`, `buildMetadata`, the
      Organization / Product + Offer JSON-LD builders and the escaping
      `serializeJsonLd`), `components/seo/JsonLd.tsx`, `app/sitemap.ts` (the
      four static routes plus every model page from the repository) and
      `app/robots.ts`. Every route now carries an absolute canonical, a
      description, Open Graph and Twitter metadata; `metadataBase` is set in
      the root layout (closing the earlier review finding about relative OG
      URLs); Organization is on `/` and each model page declares its Product
      with a priced Offer. The brand OG card
      (`public/media/og/veyra-og.jpg`) is rendered from the committed SVG
      with sharp; model pages keep their hero as the social image.
      Test-first in `tests/e2e/seo.spec.ts` plus `tests/unit/seo.test.ts`.
      ADR 0008 records the site-URL strategy.
- [x] Task 20: the performance pass, with Lighthouse before/after evidence.
      `lib/motion/device.ts` became a scored capability tier (viewport, cores,
      memory, DPR, data saver; `deviceLite()` at score >= 3) with a reactive
      `useDeviceLite()`. `GrainField` is now pure CSS (a film-rate steps()
      transform animation, no canvas or RAF, kept on lite devices and static
      under reduced motion). The Three.js scenes are dynamic chunks:
      `LightSweep` arms on scroll intent and `LightField` on approach
      (`useNearViewport`), so Three.js/R3F no longer loads on first paint.
      Framer Motion left the root layout: `PageTransition` is a CSS keyframe
      and the handoff overlay is a lazy `HandoffOverlay` chunk. Lite devices
      skip the pinned Arrival/Aerodynamics scrubs (Lineup keeps its pin
      without smoothing). The hero image uses Next 16's `preload` +
      `fetchPriority="high"`, `next.config.ts` enables AVIF before WebP, the
      Light Field recomputes its particle count on resize, Playwright runs on
      its own port (3100) so `reuseExistingServer` can never test a dev
      server, CI caches the Playwright browser, and a mobile Lighthouse
      config joins the desktop one with the numeric budgets as hard
      assertions. Desktop script transfer 507 KB -> 227 KB (budget 256 KB),
      LCP 686 -> 634 ms, score 98 -> 99; mobile script 502 -> 216 KB, TBT
      660 -> 365 ms, score 83 -> 88, LCP 2.4 s (budget 4 s); wheel-scroll on
      real GPU averaged 59.2 fps (p95 frame 16.8 ms). ADR 0009.
      Review round 1 extended the lite tier to every scrubbed timeline
      (Cabin, Performance, Invitation, the scroll-triggered MaskText reveals
      and the model hero/gallery parallaxes), dropped DPR from the device
      score (canvases clamp to DPR 2 anyway - it was pushing flagship phones
      into lite), and added `tests/e2e/lite.spec.ts`: at 390 px with 2 cores
      and 2 GB no canvas ever mounts on home or a model page, the
      Arrival/Aerodynamics pins are gone and the Lineup keeps its one pin.
- [x] Task 21: the accessibility pass. The axe scan covers every public route
      (`/`, `/models`, `/models/aeon`, `/models/lucent`, `/marque`,
      `/reserve`, a real unknown URL for the 404) and the home page under
      reduced motion; a reduced-motion walkthrough keeps every pinned/scrubbed
      beat in its final state - no pin spacers or dead scroll space, no
      leftover track transform, masks at rest, the technical drawing complete,
      the cabin open, final counters, the invitation rule untouched - and each
      beat is reachable and not vertically clipped. Fixed the recorded debts:
      model cards and lineup panels ring on keyboard focus only
      (`has-[:focus-visible]`, never on mouse click), the trim radios get the
      same row ring as the wheel options, and the reserve error summary is
      focused without `role="alert"` so it is announced once. The keyboard
      focus rings for the model card, trim radio and lineup panel are pinned
      in `tests/e2e/a11y.spec.ts`. Contrast passes AA on every route (axe,
      including champagne on obsidian and the 10 px small print).
- [x] Task 22: final QA and deployment readiness, closing M5.
      Full gate: `pnpm lint`, `pnpm typecheck`, `pnpm test` (94 unit),
      `pnpm e2e` (80 Playwright tests) and `pnpm build` all pass.
      Lighthouse asserts on the median of three runs in both configs
      (`aggregationMethod: "median"` on every assertion - LHCI's default is
      the optimistic best-of-runs). The gate started as a single run that
      flaked: mobile LCP 4040 ms, 1% over the 4000 ms budget, then 2458 ms on
      rerun. Desktop median: performance 0.99, LCP 837 ms, CLS 0, script
      transfer 228.7 KB. Mobile median: performance 0.82 (warning only), LCP
      3.5 s, CLS 0, script 216.5 KB - LCP varies 2.4-3.5 s between runs but
      every median stays under the 4 s budget. Every hard budget (LCP, CLS,
      script size, total weight) passes under median aggregation.
      Visual walkthrough at 320 / 768 / 1440 / 2560 px with and without
      reduced motion on `/`, `/models`, `/models/aeon`, `/marque` and
      `/reserve`: no horizontal overflow, no broken images, no console errors;
      screenshots of the home hero, pinned beats, models index and model page
      reviewed. `README.md` rewritten: what the site is, stack, setup, the
      command table, and deployment (import the repo in Vercel, `main` is
      production, the only env var is `NEXT_PUBLIC_SITE_URL`, no backend,
      no `vercel.json` needed).
- [x] Final whole-branch review fixes. The model page gained its Reserve
      CTA (`components/model/ReserveCTA.tsx`, section 06; Next moved to 07):
      it links to `/reserve?model=<slug>` and the reserve form pre-selects
      that model. `/reserve` reads `searchParams` (validated against the
      repository) inside a Suspense boundary, so the route keeps its static
      shell under Cache Components. `docs/design-system/` now exists -
      TOKENS.md, MOTION.md and ART-DIRECTION.md, written from what the code
      actually does. `.env` and `.env.*` are ignored, `.env.example` stays
      tracked. Covered by `tests/e2e/model-page.spec.ts` (CTA click lands on
      `/reserve?model=aeon` with Aeon selected) and `tests/e2e/reserve.spec.ts`
      (a known `model` param pre-selects, an unknown one is ignored).

- [x] Home photography and motion pass. The headlamp draw, roofline masks,
      selected-model handoff, wheel reveal, lineup shutters, drawing-to-photo
      wipe, dashboard opening and curved light field use existing VEYRA imagery.
      Checked desktop, tablet, short landscape and phone views. Production
      build, lint, typecheck, 94 unit tests and 85 Chromium tests passed
      (three workers, zero retries). The new tests exercise reverse scrolling,
      mobile model switching, both native handoff sources and the profile
      reveal. The fallback regression test waits for the second overlay
      before checking its final position.
      Lighthouse local production medians (three runs, no uploads) passed
      all enforced budgets. Mobile scored 85 with 2.69 s LCP, 0.00002 CLS
      and 218,935 bytes of scripts. The performance target of 90 is a
      warning. The first desktop set scored 78 with 0.90 s LCP as the
      Lighthouse CPU benchmark fell from 1809 to 454. An isolated repeat
      scored 99 on all three runs with median 0.66 s LCP, 0.000006 CLS
      and 231,115 bytes of scripts.

- [x] 2026-12-14 · 3D configurator + real Aeon orbit/GLB (ADR 0013, `feature/gltf-configurator`).
      The reserved `ConfiguratorMode = "gltf"` seam now mounts an opt-in 3D view
      (R3F + Three.js) on every model page. Aeon ships a real conforming GLB
      (`/media/models/aeon/aeon.glb`, `veyra_body`/`veyra_accent`/wheel anchors)
      loaded via `GLTFLoader` with paint/trim/wheel material response; models
      without a GLB keep the abstract light-form study. The photographic
      crossfade remains the default/static truth; the 3D view loads only after an
      explicit "View as 3D study" action. Reduced motion / lite devices / missing
      WebGL keep the static plate or a deterministic SVG fallback; keyboard DOM
      controls rotate/exit the study. Aeon also gained a hyperrealistic 360°
      image orbit viewer (`components/model/OrbitViewer.tsx`, 8 turntable frames,
      drag + buttons, data-driven via `model.orbit`). Verified by unit tests
      (including `orbit-viewer.test.tsx`) and e2e (`configurator.spec.ts`,
      `lite.spec.ts`); typecheck/lint/build passed.
- [x] 2026-12-13 · Precision scroll and Aeon flow study (ADR 0011).
      The pinned lineup and technical drawing follow the same scroll position
      as their range inputs. Drag either rail or focus it and press the arrow
      keys for one CSS pixel at a time. The flow study also offers Outline,
      Airflow and Finish. Reduced motion keeps the drawing and annotations
      without a pin. The studio exit and light field now follow scroll too.
      Lint, typecheck, production build, 94 unit tests and 87 Chromium
      tests passed (two workers, no retries). Browser checks include
      reversing the moving wheels and streams, dragging the lineup and
      the axe scan. Verified touch dragging in a 390 × 844 emulated viewport
      and checked control positions down to 568 × 320 landscape.
      Compared production builds against 71cb5db in local headless Chromium
      at 1440 × 900, after warming up lazy scenes. Four alternating ±300 px
      wheel inputs settled within 2 px of the target in a median 416 ms
      (previously 1,129 ms). The track and document reached the target in
      the same frame on all four runs. With rAF driving scroll from start to
      end over 3.3 s per pin, the average frame rates were 59.7 fps in the
      flow study and 59.8 fps in the lineup (previously 46.5 and 35.1).
      These are local measurements, sensitive to hardware and machine load.
      Lighthouse medians from three local production runs passed all enforced
      budgets. Desktop scored 99 (0.66 s LCP, 0.000006 CLS, 233,033 script
      bytes). Mobile scored 85 (2.61 s LCP, 0.000018 CLS, 219,707 script
      bytes), matching the previous score and below the soft goal of 90.
      An intermediate build scored 75 on mobile. The final build batches
      SVG geometry reads and sets up secondary reveals as they approach.
      One earlier three-worker run reported the required-email message
      instead of the malformed-email message on Reserve. The full two-worker
      run passed without retries. No reservation form code changed.

## In flight

Nothing. The 3D configurator slice is implemented on
`feature/gltf-configurator` (isolated worktree, branched from `develop`) and is
ready for review/merge into `develop`.

## Next

1. Review `feature/gltf-configurator` and merge it into `develop` (PR),
   then follow the normal release flow to `main`.
2. When a real conforming VEYRA GLB exists, add a loader/decode slice on top
   of the `Model3DAsset` contract (no component changes expected).
3. Deploy from `main` once merged. Set `NEXT_PUBLIC_SITE_URL` to the
   production origin in Vercel; the repo is not linked to a Vercel project yet.

## How to verify current state

- `git log --oneline` - history with one commit per state change.
- `docs/` - intent, design, decisions, design system, content bible.
- `pnpm build` - the Next.js app builds.
- `pnpm test` - the Vitest unit tests pass.
- `pnpm typecheck` - Next route types generate and TypeScript is clean.
- `pnpm e2e` - Playwright boots the production server and the smoke + axe specs pass.

## Decisions so far

See the design document sections 7 and 21, and `docs/decisions/` for ADRs:
`0001-stack-versions.md` records the resolved Next.js/React/Tailwind versions,
`0002-unit-test-tooling.md` records the Vitest/Testing Library versions,
`0003-motion-runtime.md` records the GSAP/Lenis/Motion/Three.js versions and the
single-RAF-loop wiring, `0004-content-model-and-repository.md` records the content
schema and repository semantics, `0005-qa-pipeline.md` records the QA tooling
versions, the typecheck/typegen decision and the soft-gate policy,
`0006-media-assets.md` records the imagery pipeline, the lineup slot, the
two-variant cap and the documented generation fallback,
`0007-webgl-foundation.md` records the lazy canvas host, R3F-owned disposal,
the reduced-motion static grain and the device tiers (`deviceLite`),
`0008-site-url-and-seo-surface.md` records the env-driven site URL and the SEO
surface's absolute-URL and JSON-LD-serialization decisions,
`0009-performance-pass.md` records the scored device tiers, the lazy Three.js
scene modules and the CSS grain (superseding parts of 0007).
`0010-home-studio.md` covers the image-led home sequence, roof masks
and the distinct studio and lineup sources for model transitions.
`0011-precision-scroll.md` covers direct pin scrubbing, the SVG flow study
and the rendering budget during scroll.
`0012-photo-reveal-and-cabin.md` covers the longer photographic reveal
and the framing of the interior.
`0013-gltf-configurator.md` covers the opt-in light-form 3D configurator,
the no-fake-car rule, the `Model3DAsset` GLB naming contract, and why
`GLTFLoader` is deferred until a real conforming asset exists.


