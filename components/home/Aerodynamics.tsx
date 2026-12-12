import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { CarModel } from "@/content/models";
import { AerodynamicsStage } from "./AerodynamicsStage";

/** The technical profile: a served asset, and the drawing the scroll strokes. */
const PROFILE_PATH = "public/media/technical/aeon-profile.svg";

/**
 * Aerodynamics - beat 5 of the home choreography.
 *
 * The profile SVG is read here, at render time (the home page is prerendered),
 * and inlined into the stage so the scroll timeline can stroke its paths. It
 * stays a single source of truth: the same file is served from /media/technical
 * and there is no second copy of the path data in the component.
 */
export function Aerodynamics({ model }: { model: CarModel }) {
  const profile = readFileSync(join(process.cwd(), PROFILE_PATH), "utf8");
  const drag = model.performanceSpecs.find(
    (spec) => spec.label === "Drag coefficient",
  );

  return (
    <section
      data-aerodynamics=""
      className="relative overflow-hidden border-t border-graphite/40 bg-obsidian"
    >
      <div className="mx-auto w-full max-w-[1600px] px-6 pt-24 md:px-12 md:pt-32">
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
          <div>
            <SectionLabel index="04">Aerodynamics</SectionLabel>
            <h2 className="mt-6 max-w-3xl text-[clamp(2.5rem,6vw,5.5rem)] font-light leading-[0.95] tracking-[-0.03em] text-porcelain">
              Air, given direction.
            </h2>
          </div>
          <div className="max-w-sm">
            <p className="text-sm leading-relaxed text-mist">
              Every surface is a decision about where the air should go. The
              Aeon&apos;s silhouette is one continuous answer.
            </p>
            <p className="mt-4 flex items-center gap-3 text-[0.625rem] uppercase tracking-[0.3em] text-mist">
              <span aria-hidden="true" className="h-px w-6 bg-champagne/50" />
              {model.name} / Technical study
            </p>
          </div>
        </header>
      </div>

      <AerodynamicsStage
        profile={profile}
        photograph={model.gallery[0]}
        drag={drag}
        name={model.name}
      />
    </section>
  );
}
