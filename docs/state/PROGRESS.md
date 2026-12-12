# PROGRESS

Living state of the VEYRA brand site. Update this file in every meaningful commit.

## Where we are

- Phase: M0 foundation in progress - Next.js scaffold landed (Task 1). Next: tokens,
  fonts, layout shell, QA pipeline.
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

## In flight

- [ ] M0 continues: design tokens and fonts (Task 2), motion runtime (Task 3), content
      model (Task 4), UI primitives (Task 5), chrome (Task 6), QA pipeline (Task 7).

## Next

1. M0: Tailwind v4 tokens, fonts, shell, QA pipeline.
2. M1: brand system, content model and the four car models.

## How to verify current state

- `git log --oneline` - history with one commit per state change.
- `docs/` - intent, design, decisions, design system, content bible.
- `pnpm build` - the Next.js app builds.

## Decisions so far

See the design document sections 7 and 21, and `docs/decisions/` for ADRs:
`0001-stack-versions.md` records the resolved Next.js/React/Tailwind versions.
