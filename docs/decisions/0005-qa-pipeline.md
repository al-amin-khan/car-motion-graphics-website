# 0005 - QA pipeline and CI gates

- Date: 2026-12-12
- Status: Accepted

## Context

Task 7 turns the toolchain into gates: `lefthook` hooks for pre-commit and
pre-push, a Playwright smoke suite, an axe scan and a Lighthouse budget check in
GitHub Actions, and `pnpm typecheck` / `pnpm e2e` scripts every later task runs
before committing. The design (spec §16.1) defines the gate layers and spec §15
defines the performance budgets. There is no remote yet, so the workflow is
reviewed by reading until it can run for real.

## Decision

- **Resolved versions** (installed with `@latest`, then locked):
  `@playwright/test` 1.66.0, `@axe-core/playwright` 4.14.1, `@lhci/cli` 0.17.0.
- **Typecheck generates route types first.** Next 16 route props (`LayoutProps`,
  `PageProps`) live in `.next/types`, which a fresh checkout does not have, so
  bare `tsc --noEmit` fails on a clean clone. `pnpm typecheck` is
  `next typegen && tsc --noEmit`: the same official type check, made
  self-sufficient for hooks and CI.
- **E2E against the production build.** Playwright's `webServer` runs
  `pnpm build && pnpm start` locally (self-contained) and `pnpm start` in CI
  (build is its own step). `next start` serves precompiled routes, unlike the dev
  server which compiles on demand and can time out a cold test.
- **One CI job, sequential gates.** Install -> lint -> typecheck -> unit tests ->
  build -> e2e -> axe -> Lighthouse. The pipeline is small, so a matrix buys
  nothing yet; each step fails fast.
- **Soft gates now, hard gates later.** The axe scan and Lighthouse step are
  `continue-on-error: true` until the final QA task enforces them (spec §16.1,
  §15). Axe tests are tagged `@a11y` so the e2e step excludes them
  (`--grep-invert @a11y`) and the soft step runs exactly them (`--grep @a11y`).
- **Lighthouse budgets live in `lighthouserc.json` now.** LCP < 2.5s, CLS <
  0.05, script transfer < 250KB, total weight < 1.5MB, category scores >= 0.9,
  desktop preset, one run until the budgets are enforced.

## Consequences

- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm e2e` are the
  single gate vocabulary; hooks and CI call the same scripts a developer does.
- Hooks get slower (typecheck on commit, unit tests on push), which is the
  intended trade for catching breakage before it leaves the machine.
- The Lighthouse run is a single sample, noisy by nature; it is a warning until
  the final QA pass tunes runs and thresholds.
- Action versions in `ci.yml` must be refreshed when the remote is created and
  the workflow first runs.
