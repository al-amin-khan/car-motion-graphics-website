import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { CarModel } from "@/content/models";

/**
 * The reserve beat of the model page (design §12.6): the CTA that carries the
 * car into the reservation form with the model pre-selected.
 *
 * Static by design - a rest point between the configuration preview and the
 * next model. The only motion is the button's own hover transition (colour,
 * compositor-friendly), which keeps the section's weight in its typography,
 * not in movement.
 */
export function ReserveCTA({ model }: { model: CarModel }) {
  return (
    <section
      data-model-reserve=""
      aria-labelledby="model-reserve-heading"
      className="relative border-t border-graphite/40 bg-ink"
    >
      <div className="mx-auto w-full max-w-[1600px] px-6 py-[clamp(4rem,12vh,8rem)] md:px-12">
        <SectionLabel index={model.orbit?.length ? "07" : "06"}>Reserve</SectionLabel>

        <div className="mt-10 flex flex-col gap-10 md:mt-14 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              id="model-reserve-heading"
              className="text-[clamp(2.25rem,5vw,4.5rem)] font-light leading-[0.95] tracking-[-0.02em] text-porcelain"
            >
              Reserve the{" "}
              <em className="font-serif italic">{model.name}.</em>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-mist">
              Paint, trim and timing - the concierge takes it from there. No
              payment is taken at this stage.
            </p>
          </div>

          <div className="flex flex-col gap-6 md:items-end">
            <Button asChild variant="solid">
              <Link href={`/reserve?model=${model.slug}`}>Reserve yours</Link>
            </Button>
            <p className="text-[0.625rem] uppercase tracking-[0.25em] text-mist">
              {model.name} pre-selected
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
