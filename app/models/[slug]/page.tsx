import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfigPreview } from "@/components/model/ConfigPreview";
import { Gallery } from "@/components/model/Gallery";
import { ModelHero } from "@/components/model/ModelHero";
import { NextModel } from "@/components/model/NextModel";
import { OrbitViewer } from "@/components/model/OrbitViewer";
import { ReserveCTA } from "@/components/model/ReserveCTA";
import { SpecGrid } from "@/components/model/SpecGrid";
import { JsonLd } from "@/components/seo/JsonLd";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { localCars } from "@/lib/cars";
import { buildMetadata, productJsonLd } from "@/lib/seo";

type ModelPageProps = PageProps<"/models/[slug]">;

// Keep the outgoing car until its matching hero is available. An intermediate
// loading screen breaks the shared view transition. The GLB loads separately.
export const instant = false;

/** One static route per model in the lineup. */
export async function generateStaticParams() {
  const models = await localCars.list();
  return models.map((model) => ({ slug: model.slug }));
}

/** Per-model metadata: the hero is the social image. */
export async function generateMetadata(
  props: ModelPageProps,
): Promise<Metadata> {
  const { slug } = await props.params;
  const model = await localCars.bySlug(slug);

  if (!model) {
    return { title: "Model not found" };
  }

  return buildMetadata({
    title: model.name,
    description: model.thesis,
    path: `/models/${model.slug}`,
    image: {
      url: model.hero.src,
      width: model.hero.width,
      height: model.hero.height,
      alt: model.hero.alt,
    },
  });
}

/**
 * The model detail page - this task's slice of the anatomy in design §12:
 * the hero (name, segment, price-from, key specs), the story, the gallery,
 * the performance spec grid, the configuration preview and the reserve
 * CTA (which pre-selects this model on `/reserve`).
 * Content comes from the repository; an unknown slug is the cinematic 404.
 */
export default async function ModelPage(props: ModelPageProps) {
  const { slug } = await props.params;
  const model = await localCars.bySlug(slug);

  if (!model) {
    notFound();
  }

  const next = await localCars.next(model.slug);

  return (
    <article data-model-page={model.slug}>
      <JsonLd data={productJsonLd(model)} />

      <ModelHero model={model} />

      <section
        data-model-story=""
        className="relative border-b border-graphite/40"
      >
        <div className="mx-auto w-full max-w-[1600px] px-6 py-[clamp(4rem,12vh,8rem)] md:px-12">
          <div className="grid gap-10 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-3">
              <SectionLabel index="02">The Story</SectionLabel>
            </div>

            <div className="md:col-span-7 md:col-start-5">
              <p className="font-serif text-2xl italic leading-snug text-porcelain md:text-3xl">
                {model.tagline}
              </p>

              <div className="mt-8 space-y-6 md:mt-10">
                {model.story.map((paragraph, index) => (
                  <p
                    key={index}
                    className={[
                      "leading-relaxed",
                      index === 0
                        ? "text-lg text-porcelain md:text-xl"
                        : "text-base text-mist",
                    ].join(" ")}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <p className="mt-10 flex items-center gap-4 border-t border-graphite/40 pt-6 text-[0.625rem] uppercase tracking-[0.3em] text-mist md:mt-12">
                <span aria-hidden="true" className="h-px w-10 bg-champagne/40" />
                VEYRA / {model.name}
              </p>
            </div>
          </div>
        </div>
      </section>

      <Gallery model={model} />

      {model.orbit && model.orbit.length > 0 ? (
        <OrbitViewer name={model.name} frames={model.orbit} />
      ) : null}

      <SpecGrid model={model} />

      <ConfigPreview key={model.slug} model={model} />

      <ReserveCTA model={model} />

      <NextModel next={next} index={model.orbit?.length ? "08" : "07"} />
    </article>
  );
}
