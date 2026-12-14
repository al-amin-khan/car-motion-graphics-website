# VEYRA

The brand site for VEYRA, a fictional next-generation luxury EV marque: a cinematic
single-page home showcase plus real multi-page content (models index, four model detail
pages, marque, reserve, 404).

Silence, in motion.

## Stack

- Next.js (App Router, Cache Components) + React + TypeScript
- Tailwind CSS v4 with custom design tokens
- GSAP + ScrollTrigger, Motion (Framer Motion), Three.js, Lenis for the motion system
- Vitest + Testing Library (unit), Playwright + axe (e2e and accessibility),
  Lighthouse CI (performance budgets)

Server components render the content; motion lives in client islands. Model data sits
behind a typed `CarRepository` interface (`lib/cars.ts`), so a CMS adapter can replace
the local content files without touching components.

## 3D configurator

Scroll to **Make it yours** on any model page. Each car loads its own GLB
automatically as the section approaches. Drag horizontally or use the arrow
controls to rotate the car. Paint, trim and wheel finishes change in place.
All finishes use the Turbine geometry. Reduced motion, low-power devices and
WebGL failures keep the selected paint photograph.

See [the browser previews](docs/media-review/configurator.jpg) and
[ADR 0014](docs/decisions/0014-default-3d.md) for the asset workflow.

## Requirements

- Node.js >= 22
- pnpm

## Setup

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Commands

| Command                | What it does                                            |
| ---------------------- | ------------------------------------------------------- |
| `pnpm dev`             | Dev server (Turbopack)                                   |
| `pnpm build`           | Production build                                        |
| `pnpm start`           | Serve the production build                              |
| `pnpm lint`            | ESLint over the repo                                    |
| `pnpm typecheck`       | Next route types, then `tsc --noEmit`                    |
| `pnpm test`            | Unit tests (Vitest)                                     |
| `pnpm e2e`             | Playwright against the production build (port 3100)     |
| `pnpm lighthouse`      | Lighthouse CI, desktop, enforced budgets                |
| `pnpm lighthouse:mobile` | Lighthouse CI, mobile, enforced budgets               |

A change is done when `pnpm lint && pnpm typecheck && pnpm test && pnpm e2e &&
pnpm build` pass and Lighthouse stays inside its budgets.

## Deployment

The site is a static content app with no backend - no database, no API routes, no
server state.

1. Import the repository in Vercel. The Next.js preset is detected automatically, so
   no `vercel.json` is needed.
2. `main` is the production branch: every merge to `main` deploys production.
   All work lands on `develop` first and reaches `main` through a pull request.
3. Set one environment variable in the Vercel project:

   | Variable               | Purpose                                                    |
   | ---------------------- | ---------------------------------------------------------- |
   | `NEXT_PUBLIC_SITE_URL`  | Public origin (e.g. `https://veyra.example`) used by metadata, Open Graph images, `sitemap.xml`, `robots.txt` and JSON-LD |

   Unset, it falls back to `https://veyra.example`, an RFC 2606 reserved placeholder -
   deployments must set the real domain. See `.env.example` and ADR 0008.

No other environment variables are required.

## Repository map

- `app/` - routes, layouts, metadata routes (`sitemap.ts`, `robots.ts`)
- `components/` - chrome, motion, WebGL, home beats, model and UI components
- `content/models/` - the four models' typed data
- `lib/` - car repository, motion runtime, WebGL utilities, SEO builders
- `public/media/` - generated imagery and technical artwork
- `tests/` - unit (`tests/unit/`) and Playwright (`tests/e2e/`)
- `docs/` - intent, design spec, ADRs, design system, progress state

A builder or agent picking this up should start from `AGENTS.md` and
`docs/state/PROGRESS.md`.
