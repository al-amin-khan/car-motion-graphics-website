import { Boot } from "@/components/chrome/Boot";
import { Arrival } from "@/components/home/Arrival";
import { Lineup } from "@/components/home/Lineup";
import { Manifesto } from "@/components/home/Manifesto";
import { localCars } from "@/lib/cars";

/**
 * Home - the cinematic showcase. Beats 1-4 are in place: the boot sequence,
 * the Arrival, the Manifesto and the Lineup; the remaining beats
 * (aerodynamics, cabin, performance, light field, invitation) arrive in the
 * home-showpiece tasks.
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
    </>
  );
}
