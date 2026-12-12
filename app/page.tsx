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
  const [heroModel] = models;

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <Boot />
      <Arrival models={models} />
      <Manifesto detail={heroModel.gallery[1]} />
      <Lineup models={models} />
      <Aerodynamics model={heroModel} />
      <Cabin model={heroModel} />
      <Performance model={heroModel} />
      <LightField />
      <Invitation />
    </>
  );
}
