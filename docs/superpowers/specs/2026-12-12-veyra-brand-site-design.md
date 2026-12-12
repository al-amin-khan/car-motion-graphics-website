# VEYRA Brand Site - Design Document

- Date: 2026-12-12
- Status: APPROVED by the user (2026-12-12)
- Intent: `docs/intent/2026-12-12-veyra-brand-site.md`

A builder with no access to the original conversation should be able to plan and execute
from this document alone, together with the intent file.

---

## 1. Intent and why

VEYRA is an invented, next-generation luxury EV marque: a hypercar at the apex, premium
luxury below it, next-generation design inside and out. The audience is upper-middle-class
through ultra-rich buyers. The site is the brand's first impression and must feel like a
real car brand: weighty, restrained, cinematic. The home page is the centerpiece; the rest
of the site is real content with model detail pages.

The motion is the product: every scroll should feel the mass, speed and silence of the car.

## 2. Goals

- A home page that is a genuine motion-graphics showpiece: an entrance sequence, a
  scroll-driven narrative, a lineup, technical and interior moments, a closing act.
- Multi-page site with real content: models index, four model detail pages, marque page,
  reserve page, 404.
- Deployment-ready: typed content layer, SEO, performance budgets, accessibility,
  CI quality gates, Vercel-ready.
- Model-agnostic memory: the repo documents itself well enough that any model can resume.

## 3. Non-goals

- Commerce or checkout. The reserve page is a front-end form only.
- CMS backend, user accounts, the 3D GLTF configurator (seams reserved, see section 17).
- Real photography. Images are AI-generated stand-ins; a documented swap-in seam exists.

## 4. Anti-goals (what would make this a failure even if it "works")

- Motion that feels bouncy, gimmicky, or cheap.
- Jank: dropped frames on scroll, layout thrash, animation of layout properties.
- A car that looks different in every image (consistency drift).
- Pages that are empty shells or lorem-ipsum filler.
- Lock-in: content hard-coded in components so a CMS can never replace it.

## 5. Constraints

- Stack (user-approved): Next.js App Router, TypeScript, Tailwind v4 with custom tokens.
- Animation stack (user-approved): GSAP + ScrollTrigger, Framer Motion, Three.js/WebGL,
  Lenis smooth scroll.
- Motion core: hybrid - photoreal car stills as truth, WebGL for atmosphere and abstract
  moments, SVG technical line-work for engineering beats.
- Weighty premium motion language, no gimmicks.
- Next.js philosophy is non-negotiable: server components by default, streaming with
  Suspense, official framework patterns, latest stable versions verified against current
  documentation at build time.
- Windows dev environment; deploy target Vercel.

## 6. Audience and tone

Ultra-premium buyers. Tone: silent confidence. Short declarative copy. No exclamation marks,
no feature-list marketing. Imperatives and nouns: "Silence, in motion." Typography-led,
generous negative space, dark studio palette with warm metal accents.

## 7. Approaches considered

### 7.1 Motion core

| Approach | Ceiling | Risk | Verdict |
|---|---|---|---|
| Photoreal stills + WebGL atmosphere | High | Low (one real risk: image consistency) | **Picked** |
| Fully sculpted 3D car in Three.js | Unlimited in theory | Very high: a mediocre procedural car reads cheap instantly | Rejected for the car |
| Pure image-sequence scroll (Apple-style) | High | Medium: needs many consistent frames we cannot generate reliably | Rejected |

Decision: the car is shown as photoreal imagery; Three.js owns what 3D is genuinely
better at (light fields, grain, particles, depth, post-processing); SVG line-work carries
technical precision. 3D stays deliberately abstract, never a failed attempt at realism.

### 7.2 App framework

| Approach | For | Against | Verdict |
|---|---|---|---|
| Next.js App Router | SEO metadata per route, image optimization, server components, Vercel-native | More moving parts than an SPA | **Picked** |
| Vite SPA | Fast, simple, great for animation-heavy pages | Weak SEO for a real brand site, no per-route server rendering | Rejected |
| Astro + React islands | Excellent content-first performance | Cross-page car transitions and app-like motion harder; less coherent as one React system | Rejected |

### 7.3 Content source

| Approach | Verdict |
|---|---|
| Local typed TS data behind a `CarRepository` interface | **Picked**: typed, no backend, CMS-adapter seam |
| MDX files | Rejected: car data is structured, not prose |
| Headless CMS now | Rejected: explicitly out of scope this phase |

### 7.4 Page transitions / car handoff

| Approach | Verdict |
|---|---|
| View Transitions API (`view-transition-name` on the car) with overlay fallback | **Picked** |
| Framer Motion `layoutId` alone | Rejected: does not survive Next App Router route changes without orchestration |
| No shared element | Rejected: the car traveling between pages is a stated requirement |

Implementation: a `CarHandoff` transition layer. Primary path uses the View Transitions
API where supported; fallback animates a fixed-position overlay image from source rect to
target rect with Framer Motion, then reveals the destination page. Both paths share one
geometry-measuring utility so behavior is identical.

## 8. Brand identity

- Name: VEYRA. Wordmark: wide-tracked uppercase, custom SVG. Tagline: "Silence, in motion."
- Personality: quiet authority, precision, warmth under the surface.
- Voice examples: "The quiet between 0 and 100." / "Weight, removed." / "Built by hand,
  in silence."

## 9. Design system

### 9.1 Color tokens (initial; tune in build)

```css
--color-obsidian: #0a0b0d;  /* page base */
--color-ink:      #101215;  /* raised surface */
--color-graphite: #1a1d21;  /* borders, cards */
--color-porcelain:#f4f1ea;  /* primary text */
--color-mist:     #a7a9ac;  /* secondary text */
--color-champagne:#c8b48c;  /* the one accent */
--color-glow:     #e8dcc2;  /* hover/active accent */
```

Rule: one accent. Champagne is used sparingly (index numbers, rules, active states).
Imagery carries its own color (graphite bodywork, warm light).

### 9.2 Typography

- Sans (UI, body, headlines): Geist, via `next/font`. Headlines set large, light weight,
  tight tracking.
- Editorial serif italic (emotional lines): Instrument Serif, via `next/font`.
- Scale: fluid `clamp()` tokens from 12px captions to viewport-scale display (up to ~12vw
  for hero statements). Numbers use tabular figures.

### 9.3 Motion language (the "weighty" rulebook)

Principles:
1. **Weight:** long ease-outs, no bounce, no elastic. Things decelerate like mass.
2. **Inertia:** scroll is smoothed (Lenis) and scrubbed animations follow with slight lag.
3. **Restraint:** at most two focal motions at once; everything else holds.
4. **Choreography:** staggers of 60-90ms, ordered by reading order.
5. **Continuity:** the car persists across routes; the eye never loses the subject.

Tokens:

```css
--dur-fast: 160ms; --dur-base: 320ms; --dur-slow: 640ms; --dur-cinematic: 1200ms;
--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out-quint: cubic-bezier(0.83, 0, 0.17, 1);
```

GSAP equivalents: `expo.out`, `power4.out`, `power2.inOut`; never `back`/`elastic`.
Scrubbed timelines use `scrub: 1` (slight lag = mass) unless synced to a pinned section.

### 9.4 Layout

12-column grid, max width 1600px, 24px gutters (mobile) / 48px (desktop). Full-bleed
imagery. Sections sized in viewport units where cinematic.

## 10. Information architecture

```
/            Home - cinematic showcase
/models      Lineup index (editorial grid)
/models/aeon      Hypercar
/models/lucent    Executive sedan
/models/meridian  Luxury SUV
/models/vesper    Grand tourer coupe
/marque      Brand story, design philosophy
/reserve     Reserve form (front-end only) + contact details
/not-found   Cinematic 404
```

## 11. Home page choreography (the showpiece)

Ordered beats; each is a component with its own motion spec. Scroll-driven unless noted.

1. **Boot (on load).** Wordmark draws on (SVG stroke), a thin champagne progress rule,
   percentage in tabular type. Then the curtain lifts. Skippable, ~1.4s max,
   reduced-motion: instant.
2. **The Arrival (hero).** Aeon hypercar arrives center-frame: entrance is image wipe from
   darkness + light sweep (WebGL) + headline "Silence, in motion." masked line reveal.
   Pinned ~2 viewports: on scroll the car settles slightly lower and scales, headline
   parallaxes out, floor light intensifies.
3. **Manifesto.** Full-bleed type beats: "Weight, removed." / "Noise, is a design flaw." -
   word-mask reveals scrubbed to scroll, alternating sans and serif italic. WebGL grain
   persists globally.
4. **The Lineup.** Pinned horizontal scroll: four car panels (index 01-04, name, segment,
   one stat each). Panel hover: image scale 1.02 + light sweep; click: car handoff
   transition into the model page. Ends with "View all models" link.
5. **Aerodynamics.** SVG technical profile of a car draws itself (stroke-dashoffset
   scrubbed), annotation callouts fade in at pinned points (drag coefficient, silhouette).
6. **The Cabin.** Interior image reveal: clip-path opening plus depth layers (foreground
   blur, mid image, light gradient) on scroll.
7. **Performance.** Large tabular numbers scrub up (0-100, range, top speed), with unit
   labels in champagne. Numbers count with weighty easing, never spin.
8. **The Light Field (WebGL moment).** Abstract Three.js scene: particles as light streaks
   accelerating across the viewport on scroll. This is the "marvel" 3D beat; purely
   abstract, no car geometry.
9. **Invitation.** "Reserve yours" champagne CTA + footer with oversized wordmark, sitemap,
   legal. Footer wordmark clipped by viewport bottom (classic weight trick).

## 12. Model detail page anatomy

1. **Hero:** the car arrives via handoff, name set huge, segment + price-from line,
   one-sentence thesis. Key spec strip (4 values).
2. **Overview:** editorial copy, serif pull-quote.
3. **Gallery:** 3 images with parallax + caption captions.
4. **Performance:** spec grid (power, torque, 0-100, range, charge time...), tabular.
5. **Configuration preview:** color swatches (switch hero image variant via crossfade),
   trim selector (three trims with price deltas), wheel option. UI only - the seam for the
   future 3D configurator (component `ConfigPreview` with a `mode: "static"` prop).
6. **Reserve CTA** with the model pre-selected.
7. **Next model:** car handoff again to the next model in lineup order (cyclic).

## 13. Content model

```ts
type CarSegment = "hypercar" | "sedan" | "suv" | "gt";

interface Spec { label: string; value: string; unit?: string }

interface ColorOption { id: string; name: string; hex: string; heroVariant: ImageRef }

interface Trim {
  id: string; name: string; priceDelta: number;
  highlights: string[];
}

interface CarModel {
  slug: string; name: string; segment: CarSegment;
  tagline: string; thesis: string;
  priceFrom: number; // USD
  hero: ImageRef; gallery: ImageRef[];
  keySpecs: Spec[]; performanceSpecs: Spec[];
  colors: ColorOption[]; trims: Trim[];
  story: string[]; // paragraphs
  order: number;
}
```

Repository interface (the CMS seam):

```ts
interface CarRepository {
  list(): Promise<CarModel[]>;
  bySlug(slug: string): Promise<CarModel | null>;
  next(slug: string): Promise<CarModel>;
}
```

`LocalCarRepository` reads `content/models/*.ts`. A future `CmsCarRepository` implements
the same interface; no component changes.

### 13.1 Imagery pipeline (the car assets)

- **Source:** the agent's image-generation tool in this environment (`generate_image`),
  art-directed by the prompt bible in `docs/CONTENT.md`. Real photography is a later
  swap-in through the same `ImageRef` seam.
- **Slots and ratios:** model hero 16:9 master (+ 4:5 mobile crop), lineup panels 4:5
  portrait, gallery 4:5 and 16:9, interior 16:9, color variants 2-3 per model maximum
  (drift risk grows with every variant).
- **Consistency loop:** generate a master key view per model first. Every other image
  reuses the identical car-description block, lighting block and palette block from the
  prompt bible. Variants are compared side by side in a contact sheet (`docs/media-review/`)
  and regenerated when silhouette or proportion drifts. The user reviews the final set.
- **Compositing:** images are generated on dark studio backgrounds so the car can be
  masked as a cutout for the handoff and light-sweep layers; where masking fails, the
  section falls back to a framed plate with atmospheric WebGL instead of a cutout.
- **Fallback if generation is unavailable or drifts unacceptably:** the motion core
  degrades gracefully to WebGL atmosphere plus SVG technical silhouettes, with fewer
  color variants and no per-color hero crossfade. This degradation is documented, never
  silent.

## 14. Architecture

```
app/
  layout.tsx              fonts, providers, nav/footer chrome
  page.tsx                home
  models/page.tsx
  models/[slug]/page.tsx  generateStaticParams from repository
  marque/page.tsx
  reserve/page.tsx
  not-found.tsx
components/
  chrome/   Nav, Footer, Boot
  motion/   SmoothScroll, MaskText, Reveal, Parallax, PageTransition, CarHandoff
  webgl/    CanvasHost, GrainField, LightSweep, LightField
  home/     Arrival, Manifesto, Lineup, Aerodynamics, Cabin, Performance, Invitation
  model/    ModelHero, Gallery, SpecGrid, ConfigPreview, NextModel
  ui/       Button, Stat, SpecRow, ColorSwatch, SectionLabel
content/
  models/   aeon.ts, lucent.ts, meridian.ts, vesper.ts
  models/types.ts
lib/
  cars.ts          repository interface + local impl
  motion/          tokens, gsap setup, useReducedMotion, geometry utils
  webgl/           shared renderer utilities, shaders
  seo.ts           metadata + JSON-LD builders
public/media/      generated imagery, optimized derivatives
docs/              intent, specs, decisions, state, design-system, content bible
tests/             unit (vitest), e2e (playwright)
```

Rules:
- Server components render content and pass data down; motion is isolated in client
  islands ("use client") with `useGSAP()` for scoped, auto-cleaned animations.
- Follow official Next.js patterns: route segments, `generateStaticParams`, Metadata API,
  `next/font`, `next/image`, Suspense boundaries around slow/dynamic parts, and Cache
  Components where they measurably help. Verify each API against current docs (`ctx7`)
  before use; never rely on training data for framework APIs.
- No animation of layout properties. Transform/opacity/clip-path only (plus bounded
  filter use).
- WebGL canvases mount only after their section is within ~1 viewport, DPR clamped to 2,
  and are disposed on unmount.
- `prefers-reduced-motion`: a global provider flips all motion to a "static states"
  variant - content visible, no pinning, no scrubbing, no WebGL except a static grain.

## 15. Performance budget

- LCP < 2.5s on desktop, < 4s on mid mobile; hero image preloaded, `priority`.
- CLS < 0.05 (all media has known aspect ratios).
- JS: home route < 250KB gzip above the fold including GSAP core; Three.js lazy chunk.
- 60fps scroll target on desktop; mobile "lite" mode: scrubbed timelines simplified,
  WebGL disabled below a device-class threshold.
- Images: AVIF/WebP via next/image, art-directed sizes, lazy below fold.

## 16. Accessibility, SEO, testing

- Accessibility: semantic landmarks, skip link, visible focus, keyboard-operable
  lineup/gallery, alt text for all car imagery, contrast AA, reduced-motion parity.
- SEO: per-route `metadata`, OG images, `sitemap.ts`, `robots.ts`, JSON-LD
  (`Organization`, `Product` per model with `offers`).
- Testing/quality gates: `tsc --noEmit`, ESLint, Vitest (repository, content schema),
  Playwright smoke (routes render, handoff works, reduced-motion path), axe scan,
  Lighthouse budget check. CI via GitHub Actions.

### 16.1 Branching, QA gates and release model

- `main` = deployment only. `develop` = integration. Short-lived branches per slice
  (`feature/*`, `fix/*`, `docs/*`) merge into `develop`.
- Every change must pass the gates before it reaches `develop`, and `develop` must be
  green before a release PR.
- Gate layers:
  1. **pre-commit** (Lefthook): branch guard, format, lint, typecheck on staged files.
  2. **pre-push** (Lefthook): branch guard, unit tests.
  3. **CI on PR** (GitHub Actions): lint, typecheck, unit tests, Playwright e2e, axe
     accessibility scan, Lighthouse budget, production build.
- Release: PR `develop` -> `main`, all checks required, merge on the remote, deploy.
- Local git guards block direct commits to `main` and pushes to `main`. The remote
  ruleset is the authoritative lock and is configured when the remote is created.

## 17. Future seams (reserved now, not built)

- **CMS:** `CarRepository` implementation swap; content files mirror a CMS shape.
- **Accounts:** `/account` route group reserved; nav has an optional slot; no auth code.
- **3D configurator:** `ConfigPreview` component boundary + `/models/[slug]` config
  section; a `ConfiguratorMode` type ("static" now, "gltf" later). The GLTF asset and
  viewer load lazily behind the same boundary.

## 18. Memory and continuity (repo as brain)

```
AGENTS.md                     canonical entry + read order + quality bar
docs/intent/                  confirmed intent (locked)
docs/superpowers/specs/       this document
docs/decisions/NNNN-*.md       ADRs: context, decision, consequences
docs/state/PROGRESS.md        living status: done / in flight / next / how to verify
docs/design-system/          TOKENS.md, MOTION.md, ART-DIRECTION.md
docs/CONTENT.md               voice rules + image prompt bible
```

Protocol: every meaningful change updates `PROGRESS.md`; every architecture-level choice
gets an ADR; commits are conventional and atomic; the repo is always resumable from
`main`. Git tooling enforces this: **Lefthook** (`lefthook.yml`) runs hooks (commit-msg now;
lint/typecheck/test once the toolchain exists), **Cocogitto** (`cog.toml`) verifies
conventional commits and owns versioning and the changelog, `.gitattributes` normalizes
LF, `.editorconfig` and `.gitmessage` keep the repo uniform. A specialized project skill
(`veyra-motion`) may be packaged from `docs/design-system/MOTION.md` during the build if
it proves useful.

## 19. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Generated car images look inconsistent | Prompt bible, fixed palette/lighting/angle language, master composition per model, contact-sheet review, regenerate on drift (section 13.1) |
| Scroll jank | GPU-only properties, scrub lag tuning, mobile lite mode, profiling in browser |
| GSAP + Next hydration issues | Client islands, no SSR of animated initial states, `useGSAP` cleanup |
| Shared-element transition brittleness | One geometry utility, View Transitions primary + overlay fallback, Playwright coverage |
| WebGL cost | Lazy mount, DPR clamp, dispose on unmount, static fallback |
| Scope creep | Non-goals list; seams instead of features |

## 20. Milestones (each ends in a commit + PROGRESS.md update)

- **M0 Foundation:** repo docs, git, Next.js scaffold, Tailwind v4 tokens, fonts, layout
  shell, lint/tsc/test pipeline.
- **M1 Brand system:** design tokens finalized, UI primitives, nav/footer, wordmark SVG,
  content model + repository + four models' data.
- **M2 Home showpiece:** boot, arrival, manifesto, lineup, aerodynamics, cabin,
  performance, light field, invitation - section by section with motion specs.
- **M3 Model pages & handoff:** models index, detail pages, car handoff transitions,
  configuration preview.
- **M4 Secondary pages:** marque, reserve, 404, SEO metadata + JSON-LD.
- **M5 Quality pass:** performance budget, accessibility, reduced motion, Playwright +
  Lighthouse verification, deployment config.

## 21. Calls I made that the user did not decide

- Fonts: Geist + Instrument Serif. Colors: obsidian/porcelain/champagne. One accent.
- Home beats and their order (section 11). Model page anatomy (section 12).
- View Transitions API + overlay fallback for the handoff (section 7.4).
- Content as local TS behind a repository interface (section 7.3).
- Imagery via the environment's image-generation tool with a documented fallback
  (section 13.1).
- Testing tools: Vitest + Playwright + axe + Lighthouse.

These are marked "my call"; override any of them before approval if you disagree.
