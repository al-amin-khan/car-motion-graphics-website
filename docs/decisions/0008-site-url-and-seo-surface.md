# 0008 - Site URL and the SEO surface

- Date: 2026-12-12
- Status: Accepted

## Context

Task 19 builds the SEO surface: per-route metadata, Open Graph images,
`sitemap.ts`, `robots.ts` and JSON-LD. Earlier reviews flagged that OG image
URLs shipped relative because `metadataBase` was unset. No production domain
exists yet, so the origin cannot be hardcoded, and nothing should silently
claim a domain the marque does not own.

## Decision

**One origin, from the environment.** `lib/seo.ts` owns `SITE_URL`, read from
`NEXT_PUBLIC_SITE_URL`. Unset, it falls back to `https://veyra.example` - a
`.example` TLD, reserved by RFC 2606, which can never resolve, so a deployment
that forgets the variable fails safe instead of pointing canonicals at
somebody else's site. A malformed value throws at build time (`new URL`), not
at crawl time. `.env.example` documents the variable; deployments set it to
the real domain. `.env*.local` stays git-ignored, so local previews can point
at `http://localhost:3000` without touching the committed default.

**All URL fields are absolute by construction.** `buildMetadata(page)` emits
the canonical, `og:url`, `og:image` and `twitter:image` through `absoluteUrl`,
rather than trusting `metadataBase` to resolve relative values. The root
layout still sets `metadataBase` from the same constant: it is the documented
base for every URL-based field and silences Next's warning, but pages never
depend on it implicitly.

**Sitemap and robots derive from the same constant.** `app/sitemap.ts` lists
the four static routes plus one URL per model (read from `CarRepository`), and
`app/robots.ts` points at it. No `lastModified`: content lives in Git, and
reading the clock while prerendering is forbidden under Cache Components.

**JSON-LD is serialized defensively.** `JsonLd` renders a
`application/ld+json` script through `serializeJsonLd`, which escapes `<`,
`>`, `&` and the JS line separators after `JSON.stringify`. The current data is
locally authored, but the content repository is the CMS seam - a future
adapter must not be able to close the script tag and inject markup.

## Consequences

- Going live is one env var: `NEXT_PUBLIC_SITE_URL=https://<the real domain>`.
- Canonical and social URLs in any environment are deterministic and
  inspectable (`/sitemap.xml`, view-source).
- `https://veyra.example` appearing in a production crawl output is the signal
  that the env var was not set.
- The brand OG card (`public/media/og/veyra-og.jpg`, 1200x630) is generated
  from the committed `veyra-og.svg` with sharp; model pages override it with
  their hero photograph.
