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
- Every non-trivial decision gets an ADR. Every session updates `docs/state/PROGRESS.md`.

## Commit discipline

- Conventional commits. One milestone slice per commit.
- Each commit that changes direction also updates `docs/state/PROGRESS.md` and, if needed, an ADR.
- The repo must always be resumable from `main` alone.

## Git tooling

- **Lefthook** (`lefthook.yml`) runs the hooks; `lefthook install` activates them in a clone.
- **Cocogitto** (`cog.toml`) enforces conventional commits (`cog verify`), and owns
  versioning (`cog bump`) and the changelog (`cog changelog`).
- Commit messages follow `type(scope): subject`, see `.gitmessage`
  (`git config commit.template .gitmessage`).
- Install (Windows): `scoop install lefthook cocogitto`. Other platforms: see each tool's docs.
- Line endings are LF everywhere via `.gitattributes`; formatting via `.editorconfig`.

## Commands

(Filled in as the build lands - see `docs/state/PROGRESS.md` for current status.)
