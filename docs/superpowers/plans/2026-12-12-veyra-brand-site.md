# VEYRA Brand Site - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the VEYRA luxury EV brand site: a cinematic single-page home showcase plus real multi-page content, deployment-ready, with weighty premium motion.

**Architecture:** Next.js App Router with server components rendering content from a typed `CarRepository`; motion isolated in client islands (GSAP/ScrollTrigger, Framer Motion, Three.js via lazy canvas hosts, Lenis). Content is local typed data behind an interface so a CMS adapter can replace it later.

**Tech Stack:** Next.js (latest stable), TypeScript, Tailwind v4 (custom tokens), GSAP + @gsap/react, Motion (Framer Motion), Three.js, Lenis, Vitest + Testing Library, Playwright + axe, Lighthouse CI.

**Spec:** `docs/superpowers/specs/2026-12-12-veyra-brand-site-design.md`

## Global Constraints

- Package manager: `pnpm`. Node >= 22.
- Never pin versions from memory: install with `@latest`, then record resolved versions in an ADR (`docs/decisions/`).
- Verify every framework/library API against current docs (`npx ctx7@latest`) before using it - training data may be stale.
- Conventional commits; hooks are active (`lefthook`, `cog verify`). One task = one commit minimum.
- Branch: work on `develop` (or `feature/*` from it). Never `main`.
- Motion only animates transform, opacity, clip-path (bounded filter). No layout properties. Easing family: expo/power outs, never back/elastic.
- Every animated section has a `prefers-reduced-motion` final-state path.
- Imagery via the environment's image-generation tool, art-directed by `docs/CONTENT.md`; every `<Image>` has real alt text.
- All new code passes `pnpm lint`, `pnpm typecheck`, `pnpm test` before commit.
- Fonts: Geist (sans) + Instrument Serif (editorial) through `next/font`.
- One accent color (champagne `#c8b48c`); base obsidian `#0a0b0d`, text porcelain `#f4f1ea`.

## Review Focus

- **Long copy**: model names and marketing lines longer than the mock ("VEYRA Meridian Grand Touring Edition") must not clip nav, cards or hero type.
- **Broken media**: an image that fails to load must leave alt text and layout intact (no collapsed section).
- **Reduced motion**: every pinned/scrubbed section must show its final state, fully readable, with no dead scroll space.
- **Keyboard-only use**: the horizontal lineup and gallery must be operable and focus-visible, in DOM order.
- **Extreme viewports**: 320px wide and 2560px wide; hero display type clamps and nothing overflows horizontally.

---

## Task 1: Scaffold the Next.js app

**Files:**
- Create: whole app scaffold at repo root (`app/`, `public/`, `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`)
- Modify: `lefthook.yml` (extend after scaffold)
- Test: build itself (`pnpm build`)

**Interfaces:**
- Produces: the runnable Next.js app every later task lives in.

- [ ] **Step 1:** The directory is not empty (docs, .git). Scaffold into a temp sibling dir with `pnpm create next-app@latest veyra-scaffold --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-pnpm --turbopack`, then copy its contents into the repo root (keep existing docs/.git).
- [ ] **Step 2:** Check current flags first: `npx ctx7@latest library "Next.js" "create-next-app flags"` if any flag is rejected.
- [ ] **Step 3:** Run `pnpm build`. Expected: build succeeds.
- [ ] **Step 4:** Record the resolved Next.js/React/Tailwind versions in `docs/decisions/0001-stack-versions.md`.
- [ ] **Step 5:** Commit: `build(app): scaffold Next.js app`.

## Task 2: Design tokens, fonts and global styles

**Files:**
- Create: `app/globals.css` (tokens), `lib/motion/tokens.ts`
- Modify: `app/layout.tsx` (fonts, metadata), `AGENTS.md` commands section
- Test: `tests/unit/motion-tokens.test.ts`

**Interfaces:**
- Produces: CSS custom properties and TS motion tokens (`duration`, `ease`) every motion task imports; font variables `--font-sans`, `--font-serif`.

- [ ] **Step 1:** Write the failing test that `lib/motion/tokens.ts` exports `duration = { fast: 160, base: 320, slow: 640, cinematic: 1200 }` and `ease.outExpo === "cubic-bezier(0.16, 1, 0.3, 1)"`.
- [ ] **Step 2:** Run `pnpm test`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement tokens in `lib/motion/tokens.ts`; mirror them in `app/globals.css` under Tailwind v4 `@theme` (colors from Global Constraints, font vars, durations, easings). Wire Geist + Instrument Serif in `app/layout.tsx` with `next/font`. Add `pnpm` scripts to `AGENTS.md`.
- [ ] **Step 4:** Run `pnpm test`. Expected: PASS. Run `pnpm build`.
- [ ] **Step 5:** Commit: `feat(design): add design tokens and typography`.

## Task 3: Motion runtime and providers

**Files:**
- Create: `components/motion/ReducedMotionProvider.tsx`, `components/motion/SmoothScroll.tsx`, `lib/motion/useReducedMotion.ts`, `lib/motion/gsap.ts`
- Modify: `app/layout.tsx`
- Test: `tests/unit/use-reduced-motion.test.tsx`

**Interfaces:**
- Consumes: motion tokens (Task 2).
- Produces: `useReducedMotion(): boolean`; `<SmoothScroll>` (Lenis + GSAP ticker sync); `registerGsap()` that registers ScrollTrigger once and sets `gsap.defaults({ ease: "expo.out", duration: 1 })`.

- [ ] **Step 1:** Install: `pnpm add gsap @gsap/react motion three @react-three/fiber lenis`.
- [ ] **Step 2:** Write the failing test: with `matchMedia("(prefers-reduced-motion: reduce)")` mocked true, `useReducedMotion()` returns true; mocked false returns false.
- [ ] **Step 3:** Run it. Expected: FAIL.
- [ ] **Step 4:** Implement the hook (context + matchMedia listener) and the provider; implement `SmoothScroll` with Lenis driven by the GSAP ticker, disabled when reduced motion; wrap the app in `app/layout.tsx`.
- [ ] **Step 5:** Run `pnpm test`. Expected: PASS. Commit: `feat(motion): add motion runtime and reduced-motion provider`.

## Task 4: Content model and car repository

**Files:**
- Create: `content/models/types.ts`, `content/models/{aeon,lucent,meridian,vesper}.ts`, `content/models/index.ts`, `lib/cars.ts`
- Test: `tests/unit/cars.test.ts`

**Interfaces:**
- Produces: `CarModel`, `Spec`, `Trim`, `ColorOption`, `CarSegment` (spec §13; `ImageRef = { src: string; alt: string; width: number; height: number }`); `CarRepository { list(): Promise<CarModel[]>; bySlug(slug: string): Promise<CarModel | null>; next(slug: string): Promise<CarModel> }`; `localCars: CarRepository`.

- [ ] **Step 1:** Write failing tests: `localCars.list()` resolves 4 models in `order`; `bySlug("aeon")` returns the hypercar; `bySlug("nope")` returns null; `next("vesper")` cycles to the first model; every model has >= 2 colors, >= 3 trims, non-empty `keySpecs` and `story`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement types + repository + the four model data files (real VEYRA copy: name, tagline, thesis, story paragraphs, specs with plausible luxury-EV figures, trims, colors). Image refs point at planned `public/media/` paths.
- [ ] **Step 4:** Run `pnpm test`. Expected: PASS. Commit: `feat(content): add car content model and repository`.

## Task 5: UI primitives

**Files:**
- Create: `components/ui/{Button,SectionLabel,Stat,SpecRow,ColorSwatch}.tsx`
- Test: `tests/unit/ui-primitives.test.tsx`

**Interfaces:**
- Produces: `<Button variant="solid" | "ghost" asChild?>`, `<SectionLabel index="01" children>`, `<Stat value label unit?>`, `<SpecRow spec={Spec}>`, `<ColorSwatch color selected onSelect>` (button with `aria-pressed`).

- [ ] **Step 1:** Write failing tests: Button renders an accessible name and `ghost` vs `solid` class; ColorSwatch has `aria-pressed` reflecting `selected` and calls `onSelect` on click and Enter.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement the primitives with token-based styling.
- [ ] **Step 4:** Run `pnpm test`. Expected: PASS. Commit: `feat(ui): add core UI primitives`.

## Task 6: Chrome - nav, footer, boot, 404

**Files:**
- Create: `components/chrome/{Nav,Footer}.tsx`, `app/not-found.tsx`
- Modify: `app/layout.tsx`, `app/page.tsx`
- Test: `tests/unit/chrome.test.tsx`

**Interfaces:**
- Produces: `<Nav />` (wordmark link, Models / Marque / Reserve links, mobile disclosure), `<Footer />` (sitemap, legal, oversized wordmark). Nav must not clip with long labels (Review Focus).

- [ ] **Step 1:** Write failing tests: Nav renders three links with accessible names; the mobile menu button toggles `aria-expanded`; Footer contains a link to every route.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement Nav/Footer/404 (404: dark field, one line of light, "The road ends here." + home link).
- [ ] **Step 4:** Run `pnpm test`, then `pnpm dev` and eyeball at 320px and 2560px.
- [ ] **Step 5:** Commit: `feat(chrome): add navigation, footer and 404`.

## Task 7: QA pipeline

**Files:**
- Create: `.github/workflows/ci.yml`, `vitest.config.ts`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `lighthouserc.json`
- Modify: `package.json` (scripts), `lefthook.yml` (pre-commit lint+typecheck, pre-push test)
- Test: the pipeline itself

**Interfaces:**
- Produces: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm e2e`, `pnpm build` - every later task uses these gates.

- [ ] **Step 1:** Add scripts: `typecheck: tsc --noEmit`, `test: vitest run`, `e2e: playwright test`.
- [ ] **Step 2:** Install and init Playwright (`pnpm create playwright`); write the smoke test: `/` and `/not-found` path return 200/404 and render nav.
- [ ] **Step 3:** Extend `lefthook.yml`: pre-commit runs `pnpm lint` and `pnpm typecheck`; pre-push runs `pnpm test`.
- [ ] **Step 4:** Write `ci.yml`: on PR to develop/main - pnpm install, lint, typecheck, test, build, e2e, axe scan, Lighthouse (continue-on-error until budgets are enforced in Task 27).
- [ ] **Step 5:** Run all gates locally. Expected: green. Commit: `ci: add QA pipeline and hooks`.

## Task 6.5 note
(Boot sequence is folded into Task 10 where the hero exists; no dead scroll space before content.)

## Task 8: Visual identity and imagery

**Files:**
- Create: `docs/CONTENT.md` (voice + image prompt bible), `components/brand/Wordmark.tsx`, `public/media/models/*` images
- Test: manual contact sheet (`docs/media-review/`)

**Interfaces:**
- Produces: `<Wordmark />` SVG; image assets referenced by `content/models/*.ts` (hero, gallery, interior, lineup crops).

- [ ] **Step 1:** Write `docs/CONTENT.md`: voice rules, and the prompt bible - one fixed paragraph describing the VEYRA design language (dark studio, rim light, champagne highlights, graphite bodywork), one per model (silhouette, proportions, segment), fixed camera/lighting blocks, palette block, negative prompts.
- [ ] **Step 2:** Generate each model's master hero (16:9) first, review it, then derive gallery (4:5), lineup (4:5) and 2 color variants per model with the identical blocks.
- [ ] **Step 3:** Build the contact sheet; regenerate anything that drifts in silhouette or proportion (spec §13.1). Alt text for every image in the content files.
- [ ] **Step 4:** Hand-author the `<Wordmark />` SVG (wide-tracked VEYRA).
- [ ] **Step 5:** Commit: `feat(brand): add visual identity and generated car imagery` (optimized web sizes only).

## Task 9: WebGL foundation

**Files:**
- Create: `components/webgl/CanvasHost.tsx`, `components/webgl/GrainField.tsx`, `lib/webgl/renderer.ts`
- Modify: `app/layout.tsx`
- Test: `tests/unit/canvas-host.test.tsx`

**Interfaces:**
- Produces: `<CanvasHost children className>` - mounts only when in view (IntersectionObserver), DPR clamped to 2, disposes on unmount, renders nothing when reduced motion or `deviceLite`; `<GrainField />` - full-screen animated grain shader.

- [ ] **Step 1:** Write failing test: CanvasHost renders no canvas when `useReducedMotion` is true; renders a canvas when visible and motion allowed (mock IntersectionObserver).
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement CanvasHost + GrainField (a plane with a noise shader, opacity ~0.06, animated at low fps).
- [ ] **Step 4:** Run `pnpm test`. Expected: PASS. Commit: `feat(webgl): add lazy canvas host and grain field`.

## Task 10: Boot sequence and the Arrival hero

**Files:**
- Create: `components/chrome/Boot.tsx`, `components/home/Arrival.tsx`, `components/webgl/LightSweep.tsx`, `components/motion/MaskText.tsx`
- Modify: `app/page.tsx`
- Test: `tests/e2e/hero.spec.ts`

**Interfaces:**
- Consumes: `localCars`, CanvasHost, motion tokens.
- Produces: `<MaskText as="h1" lines>` (line-mask reveal primitive used by every type beat); `<Boot />` (wordmark stroke draw + progress, max 1.4s, instant under reduced motion); `<Arrival />` (pinned 2 viewports).

- [ ] **Step 1:** Write the failing e2e: after load, the h1 "Silence, in motion." is visible; with reduced motion emulation, all hero text is visible without scrolling and no pin spacer is added.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement Boot, MaskText (hand-rolled line splitting, no paid plugin dependency), Arrival: hero image wipe-in, LightSweep shader (a soft diagonal gradient plane driven by scroll progress), pinned ScrollTrigger timeline (image settles, headline parallaxes out, floor light rises).
- [ ] **Step 4:** Run e2e + `pnpm dev` visual check. Expected: PASS / weighty feel, no bounce.
- [ ] **Step 5:** Commit: `feat(home): add boot sequence and arrival hero`.

## Task 11: Manifesto and the Lineup

**Files:**
- Create: `components/home/Manifesto.tsx`, `components/home/Lineup.tsx`
- Modify: `app/page.tsx`
- Test: `tests/e2e/lineup.spec.ts`

**Interfaces:**
- Consumes: MaskText, `localCars`.
- Produces: `<Lineup />` - pinned horizontal scroll with one panel per model; each panel is a link to `/models/[slug]` with index, name, segment, one stat.

- [ ] **Step 1:** Write the failing e2e: lineup shows 4 panels with accessible link names; keyboard Tab reaches each panel link; with reduced motion, panels stack vertically and all are visible.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement Manifesto (word-mask type beats scrubbed to scroll) and Lineup (pinned translateX timeline computed from panel widths; hover light sweep; no layout animation).
- [ ] **Step 4:** Run e2e. Expected: PASS. Commit: `feat(home): add manifesto and lineup sections`.

## Task 12: Aerodynamics, Cabin, Performance

**Files:**
- Create: `components/home/Aerodynamics.tsx`, `components/home/Cabin.tsx`, `components/home/Performance.tsx`, `public/media/technical/aeon-profile.svg`
- Modify: `app/page.tsx`
- Test: `tests/unit/performance-counter.test.ts`

**Interfaces:**
- Produces: `<Aerodynamics />` (hand-authored SVG profile, stroke-dashoffset scrubbed, annotation callouts), `<Cabin />` (clip-path reveal with depth layers), `<Performance />` (tabular numbers scrubbed).

- [ ] **Step 1:** Write the failing unit test for the counter formatting helper: `formatCounter(1.9, 1) === "1.9"`, `formatCounter(320, 0) === "320"` (tabular, no rounding drift).
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement the three sections; counters use the helper and scrub by progress, never spin.
- [ ] **Step 4:** Run `pnpm test` + visual check. Expected: PASS. Commit: `feat(home): add aerodynamics, cabin and performance sections`.

## Task 13: Light Field and Invitation

**Files:**
- Create: `components/webgl/LightField.tsx`, `components/home/Invitation.tsx`
- Modify: `app/page.tsx`
- Test: manual visual + reduced-motion e2e check

**Interfaces:**
- Produces: `<LightField />` - abstract Three.js particle streaks accelerating with scroll; `<Invitation />` - closing CTA to `/reserve`.

- [ ] **Step 1:** Implement LightField (points shader, scroll-driven velocity uniform, mounted via CanvasHost, particle count scaled to viewport).
- [ ] **Step 2:** Implement Invitation; footer wordmark clipped by the viewport bottom.
- [ ] **Step 3:** Verify: reduced motion shows a static composition; mobile lite mode skips WebGL gracefully.
- [ ] **Step 4:** Commit: `feat(home): add light field and invitation`.

## Task 14: Models index page

**Files:**
- Create: `app/models/page.tsx`, `components/model/ModelCard.tsx`
- Test: `tests/e2e/models-index.spec.ts`

**Interfaces:**
- Consumes: `localCars.list()`.
- Produces: editorial grid, one card per model linking to its detail page.

- [ ] **Step 1:** Failing e2e: `/models` renders 4 links, each navigates to the right slug.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement (server component; hover image scale in a client island).
- [ ] **Step 4:** Run. Expected: PASS. Commit: `feat(models): add lineup index page`.

## Task 15: Model detail page - hero, story, gallery

**Files:**
- Create: `app/models/[slug]/page.tsx`, `components/model/{ModelHero,Gallery}.tsx`
- Test: `tests/e2e/model-page.spec.ts`

**Interfaces:**
- Consumes: `localCars.bySlug`, `generateStaticParams`.
- Produces: static route per model with `generateMetadata` (title, description, OG image), hero, story, gallery.

- [ ] **Step 1:** Failing e2e: `/models/aeon` shows "AEON", price-from, key specs; unknown slug renders 404.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement with `generateStaticParams` from the repository and `notFound()` for unknown slugs.
- [ ] **Step 4:** Run. Expected: PASS. Commit: `feat(model): add model detail hero, story and gallery`.

## Task 16: Specs and configuration preview

**Files:**
- Create: `components/model/SpecGrid.tsx`, `components/model/ConfigPreview.tsx`
- Test: `tests/unit/config-preview.test.tsx`

**Interfaces:**
- Produces: `<ConfigPreview model mode="static">` - color swatches crossfade the hero image variant, trim selector updates the displayed price (`priceFrom + trim.priceDelta`), wheel option list; `mode` typed as `"static" | "gltf"` with `"gltf"` reserved (spec §17).

- [ ] **Step 1:** Failing test: selecting the second trim updates the price text to the computed value; selecting a color calls `aria-pressed` state correctly; `mode="static"` renders no canvas.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement SpecGrid + ConfigPreview.
- [ ] **Step 4:** Run. Expected: PASS. Commit: `feat(model): add spec grid and configuration preview`.

## Task 17: Car handoff and page transitions

**Files:**
- Create: `components/motion/PageTransition.tsx`, `components/motion/CarHandoff.tsx`, `lib/motion/geometry.ts`
- Modify: model card click path, next-model section, `app/layout.tsx`
- Test: `tests/e2e/handoff.spec.ts`

**Interfaces:**
- Produces: `measure(element): DOMRect`; handoff uses View Transitions API when available (`view-transition-name` on the car image), else a Framer Motion overlay animating source rect → target rect.

- [ ] **Step 1:** Failing e2e: clicking a lineup panel navigates to the model page and the hero image is visible (transition completes) - assert both with and without View Transitions support (feature flag mock).
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement geometry util + handoff + `<NextModel />` navigation; respect reduced motion (instant cut).
- [ ] **Step 4:** Run. Expected: PASS. Commit: `feat(motion): add car handoff page transitions`.

## Task 18: Marque and Reserve pages

**Files:**
- Create: `app/marque/page.tsx`, `app/reserve/page.tsx`, `components/reserve/ReserveForm.tsx`
- Test: `tests/e2e/reserve.spec.ts`

**Interfaces:**
- Produces: reserve form (name, email, model select from repository, message) with accessible validation and a static confirmation state; no backend (seam documented).

- [ ] **Step 1:** Failing e2e: submitting an empty form shows accessible error messages; a valid submit shows the confirmation state.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement both pages (server components for content; form is a client island with native constraint validation enhanced with custom messages).
- [ ] **Step 4:** Run. Expected: PASS. Commit: `feat(pages): add marque and reserve pages`.

## Task 19: SEO surface

**Files:**
- Create: `lib/seo.ts`, `app/sitemap.ts`, `app/robots.ts`, JSON-LD component
- Modify: all page `generateMetadata`
- Test: `tests/e2e/seo.spec.ts`

**Interfaces:**
- Produces: `buildMetadata(page): Metadata`; `<JsonLd data>`; Organization on `/`, Product + Offer per model page.

- [ ] **Step 1:** Failing e2e: each route has a unique `<title>`, a meta description, one `h1`, and model pages include `application/ld+json` with `@type: "Product"` and an `offers.price`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement SEO helpers, sitemap, robots, JSON-LD, per-page metadata with OG images.
- [ ] **Step 4:** Run. Expected: PASS. Commit: `feat(seo): add metadata, json-ld, sitemap and robots`.

## Task 20: Performance pass

**Files:**
- Modify: all sections, `next.config.ts`, `app/layout.tsx`
- Test: Lighthouse run + budget assertions

**Interfaces:**
- Produces: `deviceLite` detection (`lib/motion/device.ts`) used by CanvasHost; hero image preloaded (`priority`).

- [ ] **Step 1:** Run Lighthouse on a production build; record baseline.
- [ ] **Step 2:** Fix to meet the budgets (spec §15): preload hero, size images, lazy-load Three.js chunk, clamp DPR, simplify scrub timelines on lite devices.
- [ ] **Step 3:** Re-run; verify LCP < 2.5s desktop, CLS < 0.05, no layout-jank in the scroll recording.
- [ ] **Step 4:** Commit: `perf(app): meet performance budgets`.

## Task 21: Accessibility pass

**Files:**
- Modify: as findings dictate
- Test: `tests/e2e/a11y.spec.ts` (axe on every route)

**Interfaces:** none new.

- [ ] **Step 1:** Write the failing axe e2e across `/`, `/models`, `/models/aeon`, `/marque`, `/reserve`, 404; plus a reduced-motion walkthrough of the home page.
- [ ] **Step 2:** Run. Expected: FAIL with real violations.
- [ ] **Step 3:** Fix: contrast, focus order, landmarks, alt text, keyboard traps, reduced-motion parity.
- [ ] **Step 4:** Run. Expected: PASS. Commit: `fix(a11y): resolve accessibility audit findings`.

## Task 22: Final QA and deployment readiness

**Files:**
- Create: `README.md`, `vercel.json` (if needed), `.env.example` (empty by design)
- Modify: `lighthouserc.json`, `docs/state/PROGRESS.md`
- Test: full pipeline

- [ ] **Step 1:** Run the full gate: `pnpm lint && pnpm typecheck && pnpm test && pnpm e2e && pnpm build`.
- [ ] **Step 2:** Run Lighthouse CI with enforced budgets; fix any regression.
- [ ] **Step 3:** Write `README.md`: what it is, setup, commands, deployment (Vercel import of the repo, `main` = production), env (none).
- [ ] **Step 4:** Final visual walkthrough at 320 / 768 / 1440 / 2560 px, with and without reduced motion.
- [ ] **Step 5:** Update `PROGRESS.md` to "complete", tag `v1.0.0` on `main` after the release merge.
- [ ] **Step 6:** Commit: `chore(release): prepare deployment`.

---

## Self-Review Notes

- Spec coverage: home beats (Tasks 10-13), model pages (14-17), secondary pages (18), SEO (19), performance (20), a11y (21), deployment (22), memory docs (all commits + PROGRESS updates).
- Type consistency: `CarModel`, `CarRepository`, `ImageRef`, `deviceLite`, `formatCounter` are each defined once and reused by name.
- Review Focus lines are pinned to tasks: long copy (6), broken media (8, 10), reduced motion (10, 11, 17, 21), keyboard (11, 21), viewports (6, 22).
