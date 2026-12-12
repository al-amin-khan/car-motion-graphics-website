import type { Metadata } from "next";
import { ModelCard } from "@/components/model/ModelCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { localCars } from "@/lib/cars";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Models",
  description:
    "The VEYRA lineup: hypercar, executive sedan, luxury SUV and grand tourer. Four cars, one silence.",
  path: "/models",
});

/**
 * The editorial rhythm of the grid: wide, narrow, narrow, wide - the narrow
 * cards dropped to break the row line. Static class strings, because Tailwind
 * cannot see interpolated class names.
 */
const EDITORIAL_SPANS = [
  "md:col-span-7",
  "md:col-span-5 md:mt-40",
  "md:col-span-5",
  "md:col-span-7 md:mt-40",
] as const;

/**
 * The Models index - the lineup as an editorial spread: a typographic header,
 * then one card per model in lineup order, each linking to its detail page.
 * Content comes from the repository, never from the component.
 */
export default async function ModelsPage() {
  const models = await localCars.list();

  return (
    <section data-models-index="" className="relative">
      <div className="mx-auto w-full max-w-[1600px] px-6 pb-[clamp(4rem,10vh,8rem)] pt-[clamp(4rem,12vh,9rem)] md:px-12">
        <header>
          <SectionLabel index="01">The Lineup</SectionLabel>

          <div className="mt-10 flex flex-col gap-10 md:mt-14 md:flex-row md:items-end md:justify-between">
            <h1 className="max-w-3xl text-[clamp(2.75rem,7vw,7.5rem)] font-light leading-[0.92] tracking-[-0.02em] text-porcelain">
              The <em className="font-serif italic">Lineup</em>
            </h1>
            <p className="max-w-xs text-sm leading-relaxed text-mist md:pb-4">
              Four cars, one silence. Each begins with the same question: what
              can be removed?
            </p>
          </div>

          <p className="mt-12 flex items-center gap-4 text-[0.625rem] uppercase tracking-[0.3em] text-mist md:mt-16">
            <span className="tabular-nums text-champagne">
              {String(models.length).padStart(2, "0")}
            </span>
            Models
          </p>
        </header>

        <ol className="mt-12 grid grid-cols-1 gap-y-16 md:mt-20 md:grid-cols-12 md:gap-x-10 md:gap-y-24">
          {models.map((model, index) => (
            <li
              key={model.slug}
              data-model-card=""
              className={[
                "group relative",
                EDITORIAL_SPANS[index % EDITORIAL_SPANS.length],
                "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-champagne",
              ].join(" ")}
            >
              <ModelCard model={model} index={index} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
