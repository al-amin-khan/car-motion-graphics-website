# AGENTS.md - VEYRA Brand Site

This file is the canonical entry point for any AI model or human picking up this repository.
Read it first, then follow the read order below before touching code.

## Read order (do this before any work)

1. `docs/intent/` - the confirmed statement of intent. Do not reopen settled decisions.
2. `docs/superpowers/specs/` - the approved design document for the build.
3. `docs/decisions/` - architecture decision records (ADRs), newest decisions win.
4. `docs/state/PROGRESS.md` - what is done, what is in flight, what is next, how to verify.
5. `docs/design-system/` - tokens, motion language, art direction.
6. `docs/CONTENT.md` - content and image-generation conventions.

## Quality bar

- Luxury-grade, weighty motion. Never gimmicky, never bouncy, never cheap.
- Accessibility is not optional: reduced-motion paths, keyboard support, contrast.
- Performance budgets are enforced, not aspirational (see design doc).
- Next.js-first: follow official Next.js/React/Vercel guidance (server components by
  default, streaming with Suspense, Cache Components where they pay, `next/font`,
  `next/image`, the Metadata API). Verify APIs against current docs (`npx ctx7@latest`)
  instead of memory, and use the latest stable versions for future-proof deployment.
- Every non-trivial decision gets an ADR. Every session updates `docs/state/PROGRESS.md`.

## Commit discipline

- Conventional commits. One milestone slice per commit.
- Each commit that changes direction also updates `docs/state/PROGRESS.md` and, if needed, an ADR.
- The repo must always be resumable from `main` alone.

## Branching and releases

- **main** is the deployment branch. It only receives merges from `develop` through a
  pull request on the remote. Never commit or push to it directly.
- **develop** is the integration branch. All work lands here first.
- Work happens on short-lived branches: `feature/<slice>`, `fix/<slice>`, `docs/<slice>`,
  branched from `develop`, merged back into `develop`.
- Release flow: `develop` -> pull request -> all CI checks green -> merge on the remote ->
  deploy from `main`.
- Local guards (Lefthook) block commits on `main` and pushes to `main`. Server-side
  protection (GitHub ruleset on `main`: no direct pushes, required PR + status checks)
  must be configured as soon as a remote exists - it is the real lock.

## Git tooling

- **Lefthook** (`lefthook.yml`) runs the hooks; `lefthook install` activates them in a clone.
- **Cocogitto** (`cog.toml`) enforces conventional commits (`cog verify`), and owns
  versioning (`cog bump`) and the changelog (`cog changelog`).
- Commit messages follow `type(scope): subject`, see `.gitmessage`
  (`git config commit.template .gitmessage`).
- Install (Windows): `scoop install lefthook cocogitto`. Other platforms: see each tool's docs.
- Line endings are LF everywhere via `.gitattributes`; formatting via `.editorconfig`.

## Commands

- `pnpm dev` - dev server (Turbopack).
- `pnpm build` - production build.
- `pnpm start` - serve the production build.
- `pnpm lint` - ESLint over the repo.
- `pnpm test` - unit tests (Vitest, files in `tests/unit/`).
- `pnpm typecheck` - Next route types then `tsc --noEmit`.
- `pnpm e2e` - Playwright against the production build.

## Environment

- `NEXT_PUBLIC_SITE_URL` - the public origin used by metadata, Open Graph
  images, `sitemap.xml`, `robots.txt` and JSON-LD. Unset it falls back to
  `https://veyra.example` (a reserved placeholder); deployments must set the
  real domain. See `.env.example` and ADR 0008.

CI runs the same gates on every pull request - see `.github/workflows/ci.yml`
and `docs/state/PROGRESS.md` for the current status.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
