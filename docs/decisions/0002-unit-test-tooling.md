# 0002 - Unit test tooling

- Date: 2026-12-12
- Status: Accepted

## Context

Task 2 is the first task that writes unit tests, so the unit-test runner is set up
here (controller ruling). Playwright, CI and the remaining git hooks are Task 7. The
global constraint applies: install with `@latest` and record the resolved versions.

## Decision

Use **Vitest** with **React Testing Library** in a **jsdom** environment.

| Package | Resolved version |
| --- | --- |
| vitest | 5.1.2 |
| @vitejs/plugin-react | 6.3.1 |
| jsdom | 31.2.0 |
| @testing-library/react | 16.3.3 |
| @testing-library/jest-dom | 8.0.0 |

Configuration:

- `vitest.config.ts`: React plugin, `environment: "jsdom"`, `vitest.setup.ts` (loads
  the jest-dom matchers), `@` alias to the repo root, tests matched from
  `tests/unit/**/*.test.{ts,tsx}`.
- `package.json`: `"test": "vitest run"`.

## Consequences

- Tests can import app code with the same `@/` alias the app uses.
- Vite currently prints a warning that `vitest.config.ts` uses ESM syntax while loaded
  as CommonJS; it is harmless. It disappears if the package ever moves to
  `"type": "module"` or the config is renamed to `.mts`.
- Playwright e2e, axe, Lighthouse and CI wiring are deliberately not part of this
  decision; Task 7 owns them.
