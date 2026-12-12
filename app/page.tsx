import { Boot } from "@/components/chrome/Boot";
import { Arrival } from "@/components/home/Arrival";
import { localCars } from "@/lib/cars";

/**
 * Home - the cinematic showcase. Beat 1 (boot) and beat 2 (the Arrival) are
 * in place; the remaining beats (manifesto, lineup, aerodynamics, cabin,
 * performance, light field, invitation) arrive in the home-showpiece tasks.
 */
export default async function Home() {
  const [heroModel] = await localCars.list();

  return (
    <>
      <Boot />
      <Arrival model={heroModel} />
    </>
  );
}
