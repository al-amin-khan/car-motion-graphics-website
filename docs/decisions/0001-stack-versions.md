# 0001 - Stack versions

- Date: 2026-12-12
- Status: Accepted

## Context

Task 1 scaffolds the Next.js app. The global constraint is: never pin versions from
memory - install with `@latest` and record the resolved versions here. The scaffold was
created with `pnpm create next-app@latest` (create-next-app 16.5.1) on Windows with
pnpm 12.25.1 and Node 26.15.0, then copied into the repo root.

## Decision

Keep the versions the official scaffolder resolved on 2026-12-12, with the toolchain
the design document requires:

| Package | Resolved version |
| --- | --- |
| next | 16.5.1 |
| react | 19.3.1 |
| react-dom | 19.3.1 |
| tailwindcss | 4.3.3 |
| @tailwindcss/turbopack | 4.3.3 |
| typescript | 5.9.3 |
| eslint | 10.16.0 |
| eslint-config-next | 16.5.1 |
| @types/node | 20.19.43 |
| @types/react | 19.3.3 |
| @types/react-dom | 19.3.0 |

Environment: Node 26.15.0, pnpm 12.25.1 (recorded in `package.json` as
`packageManager`).

Scaffold defaults kept as generated: Turbopack (the default bundler in Next 16),
Cache Components (`cacheComponents: true`) and Partial Prefetching
(`partialPrefetching: true`) in `next.config.ts`, Tailwind v4 wired through the
`@tailwindcss/turbopack` loader instead of a PostCSS config.

## Consequences

- Later tasks must not assume a `postcss.config.mjs` exists; Tailwind is configured
  through `next.config.ts` in this setup.
- Cache Components are on, so dynamic data must sit behind Suspense boundaries as
  routes are added. If they cost more than they pay, they can be turned off per route
  or globally with an ADR superseding this one.
- `pnpm outdated` will report newer versions; upgrades are deliberate decisions, not
  automatic. Re-run the gates after any upgrade.
