# TOKENS - the VEYRA design tokens

What is in the code, not what we wish were in the code. The sources of truth are
`app/globals.css` (the Tailwind v4 `@theme` block) and `lib/motion/tokens.ts`
(the TypeScript mirror for GSAP / Motion code). Change a token there, not in a
component.

## Color

One accent: champagne. Everything else is a shade of the studio.

| Token | Value | Role |
|---|---|---|
| `obsidian` | `#0a0b0d` | page base, the darkness the car sits in |
| `ink` | `#101215` | raised surface (alternating sections, plates) |
| `graphite` | `#1a1d21` | borders, cards, hairlines (usually at 40-60% opacity) |
| `porcelain` | `#f4f1ea` | primary text, speculars |
| `mist` | `#a7a9ac` | secondary text, labels, captions |
| `champagne` | `#c8b48c` | the one accent: index numbers, rules, active states |
| `glow` | `#e8dcc2` | hover / active accent |

Semantic aliases: `background` = obsidian, `foreground` = porcelain. The
`color-scheme` is `dark`; selection is champagne on obsidian.

Rules:

- Champagne is scarce. It marks an index, a rule, a selected state, a unit. If
  two accents compete in one viewport, one is wrong.
- Imagery carries its own color (graphite bodywork, warm light). UI does not
  compete with it.
- The warm clay `#e0a48c` in `ReserveForm` is an error tone, not a theme token -
  it exists so invalid fields read as warnings without introducing a second
  brand accent.

## Typography

Two families, wired from `next/font` in `app/layout.tsx`:

| Token | Family | Use |
|---|---|---|
| `font-sans` | Geist (`--font-geist-sans`) | UI, body, headlines |
| `font-serif` | Instrument Serif 400, normal + italic (`--font-instrument-serif`) | emotional lines, pull quotes, the italic half of a headline |

There is no fixed type scale - sizes are fluid `clamp()` expressions chosen per
section, all built from the same handful of shapes:

- Viewport display: `clamp(3.5rem, 13vw, 12rem)` (model hero name),
  `clamp(3rem, min(11vw, 16svh), 10rem)` (editorial serif statements).
- Section display: `clamp(2.25rem, 5vw, 4.5rem)` (section headings).
- Body: `text-sm` (14px) for running copy, `text-base`/`text-lg` for lead
  paragraphs.
- Micro-label: `0.625rem`-`0.6875rem`, uppercase, tracking `0.2em`-`0.3em`.
- Headlines are light weight with tight tracking (`-0.01em` to `-0.03em`);
  uppercase is reserved for names and labels.
- Every number is `tabular-nums` - specs, prices, counters, index numbers.

## Spacing and layout

- 12-column grid (`md:grid-cols-12`), max width `1600px` (`max-w-[1600px]`).
- Gutters: `px-6` (24px) mobile, `md:px-12` (48px) desktop.
- Column gaps: `gap-10` on the 12-column grids, `gap-8`-`gap-16` elsewhere.
- Vertical rhythm: section padding `py-[clamp(4rem, 12vh, 8rem)]`; headers and
  beats separated by `clamp()` margins so the page breathes with the viewport.
- Full-bleed imagery; cinematic sections sized in viewport units (`svh`).
- Structure is drawn with hairlines (`border-graphite/40`), not boxes.

## Motion tokens

Mirrored in `lib/motion/tokens.ts` as `duration` / `ease`; CSS code uses the
custom properties, TS motion code (GSAP, Motion) imports the mirror.

| Token | Value |
|---|---|
| `--dur-fast` | `160ms` |
| `--dur-base` | `320ms` |
| `--dur-slow` | `640ms` |
| `--dur-cinematic` | `1200ms` |
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `--ease-in-out-quint` | `cubic-bezier(0.83, 0, 0.17, 1)` |

Other durations fixed in code:

- GSAP house defaults: `expo.out`, 1s (`registerGsap()`), scrubbed timelines
  `scrub: 1`.
- View transitions: 900ms for the car morph, 500ms for the root crossfade,
  expo easing.
- Page reveal (`PageTransition`): 600ms opacity, expo.
- Film grain: 1s, `steps(12)` - twelve discrete positions a second.

Never introduce a bounce or elastic curve (see `MOTION.md`).
