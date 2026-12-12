# PROGRESS

Living state of the VEYRA brand site. Update this file in every meaningful commit.

## Where we are

- Phase: M0 foundation in progress - Next.js scaffold (Task 1), design tokens,
  fonts, global styles + unit-test runner (Task 2), the motion runtime (Task 3),
  the content model + car repository (Task 4), the shared UI primitives
  (Task 5) and the site chrome (Task 6: nav, footer, 404) landed. Next: the QA
  pipeline.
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

## In flight

- [ ] M0 continues: QA pipeline (Task 7).

## Next

1. M0: QA pipeline.
2. M1: brand system and chrome around the four car models.

## How to verify current state

- `git log --oneline` - history with one commit per state change.
- `docs/` - intent, design, decisions, design system, content bible.
- `pnpm build` - the Next.js app builds.
- `pnpm test` - the Vitest unit tests pass.

## Decisions so far

See the design document sections 7 and 21, and `docs/decisions/` for ADRs:
`0001-stack-versions.md` records the resolved Next.js/React/Tailwind versions,
`0002-unit-test-tooling.md` records the Vitest/Testing Library versions,
`0003-motion-runtime.md` records the GSAP/Lenis/Motion/Three.js versions and the
single-RAF-loop wiring, `0004-content-model-and-repository.md` records the content
schema and repository semantics.
