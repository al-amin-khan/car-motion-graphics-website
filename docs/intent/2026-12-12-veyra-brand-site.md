# VEYRA Brand Site - Confirmed Intent

- Date: 2026-12-12
- Source: interview between user and agent (this conversation)
- Status: CONFIRMED ("yes" given by user)

## Statement of Intent

- **Outcome:** A deployment-ready, multi-page brand site for VEYRA, a next-generation luxury EV marque. The home page is a single cinematic showcase; each model card opens a full detail page with configuration and information.
- **User:** Upper-middle-class through ultra-rich buyers who expect restraint, craft and exclusivity, not feature lists.
- **Why now:** VEYRA is a new-generation brand: hypercar at the apex, premium luxury below it, next-generation design inside and out. The site is the first impression of that.
- **Success:** Anyone who lands on it feels it is outstanding. Every scroll carries the weight and motion of the car. It reads as a real car brand with real cars, never a demo.
- **Constraint:** Motion must feel weighty and expensive, never cheap. Hybrid motion core: photoreal car imagery as truth, Three.js/WebGL for atmosphere and abstract moments, SVG technical line-work, GSAP + ScrollTrigger for scroll choreography, Framer Motion for page transitions and the car's handoff between pages, Lenis for smooth scroll. Stack: Next.js (App Router) + TypeScript + Tailwind v4 with custom design tokens.
- **Memory requirement:** The repository carries its own memory: AGENTS.md, decision records, state docs and design-system docs, so any model can resume the project with the same quality bar.
- **Later (seams reserved now, not built):** CMS-managed content, user accounts, real customer deployment assets, rotating 3D GLTF car configurator.

## Decisions locked in the interview

1. Brand is invented: **VEYRA**. Tagline: *"Silence, in motion."*
2. Lineup of four models, each with a detail page:
   - VEYRA Aeon - hypercar halo (arrives center-frame on landing)
   - VEYRA Lucent - flagship executive sedan
   - VEYRA Meridian - luxury SUV
   - VEYRA Vesper - grand tourer coupe
3. Home page is a one-page cinematic showcase; the site is multi-page.
4. Motion core is hybrid (photoreal car + WebGL atmosphere + SVG technical layers), chosen after weighing photoreal-only and sculpted-3D-car approaches.
5. Content layer sits behind a typed interface now (local data), so a CMS adapter can replace it later without rework.
6. Routes and components reserve seams for accounts and the 3D configurator.

## Out of scope for this phase

- Real commerce/checkout
- CMS backend
- User accounts
- Rotating 3D configurator with a real GLTF car model
- Real photography (AI-generated stand-in imagery for now; swap-in seam documented)
