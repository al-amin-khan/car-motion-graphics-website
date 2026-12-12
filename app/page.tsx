import { Boot } from "@/components/chrome/Boot";
import { Aerodynamics } from "@/components/home/Aerodynamics";
import { Arrival } from "@/components/home/Arrival";
import { Cabin } from "@/components/home/Cabin";
import { Invitation } from "@/components/home/Invitation";
import { Lineup } from "@/components/home/Lineup";
import { Manifesto } from "@/components/home/Manifesto";
import { Performance } from "@/components/home/Performance";
import { LightField } from "@/components/webgl/LightField";
import { localCars } from "@/lib/cars";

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
      <Boot />
      <Arrival model={heroModel} />
      <Manifesto />
      <Lineup models={models} />
      <Aerodynamics model={heroModel} />
      <Cabin model={heroModel} />
      <Performance model={heroModel} />
      <LightField />
      <Invitation />
    </>
  );
}
