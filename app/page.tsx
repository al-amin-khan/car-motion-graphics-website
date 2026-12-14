import type { Metadata } from "next";
import { Boot } from "@/components/chrome/Boot";
import { Aerodynamics } from "@/components/home/Aerodynamics";
import { Arrival } from "@/components/home/Arrival";
import { Cabin } from "@/components/home/Cabin";
import { Invitation } from "@/components/home/Invitation";
import { Lineup } from "@/components/home/Lineup";
import { Manifesto } from "@/components/home/Manifesto";
import { Performance } from "@/components/home/Performance";
import { JsonLd } from "@/components/seo/JsonLd";
import { LightField } from "@/components/webgl/LightField";
import { localCars } from "@/lib/cars";
import {
  buildMetadata,
  organizationJsonLd,
  SITE_DESCRIPTION,
} from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "VEYRA - Silence, in motion",
  description: SITE_DESCRIPTION,
  path: "/",
  // The home page owns the full brand line; no "| VEYRA" suffix.
  absoluteTitle: true,
});

/**
 * Home - the cinematic showcase, complete: the boot sequence, the Arrival,
 * the Manifesto, the Lineup, Aerodynamics, the Cabin, Performance, the Light
 * Field and the Invitation, which closes into the footer.
 */
export default async function Home() {
  const models = await localCars.list();
  const heroModel = models[0];

  // The repository seam can return an empty lineup (a CMS adapter will not
  // necessarily have the four local models). Keep the page readable rather
  // than crashing on heroModel.gallery below.
  if (!heroModel) {
    return (
      <section className="relative flex min-h-[70svh] items-center border-b border-graphite/40">
        <div className="mx-auto w-full max-w-[1600px] px-6 md:px-12">
          <h1 className="font-serif text-[clamp(3rem,min(11vw,16svh),10rem)] italic leading-[0.9] tracking-[-0.01em] text-porcelain">
            Silence, in motion.
          </h1>
        </div>
      </section>
    );
  }

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <Boot />
      <Arrival models={models} />
      <Manifesto detail={heroModel.gallery[1] ?? heroModel.gallery[0] ?? heroModel.hero} />
      <Lineup models={models} />
      <Aerodynamics model={heroModel} />
      <Cabin model={heroModel} />
      <Performance model={heroModel} />
      <LightField />
      <Invitation />
    </>
  );
}
