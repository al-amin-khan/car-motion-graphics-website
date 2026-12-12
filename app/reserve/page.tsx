import type { Metadata } from "next";
import { Suspense } from "react";
import { MaskText } from "@/components/motion/MaskText";
import {
  ReserveForm,
  type ReserveModelOption,
} from "@/components/reserve/ReserveForm";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { localCars } from "@/lib/cars";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Reserve",
  description:
    "Begin a reservation with the VEYRA concierge. Four cars, one silence - the collection is open.",
  path: "/reserve",
});

/**
 * The form's model pre-selection, isolated so `/reserve` stays a static shell.
 *
 * `searchParams` is request-time data; under Cache Components it must be read
 * inside a Suspense boundary or the whole route stops prerendering. The
 * fallback is the same form with no selection, so the swap changes one select
 * value and nothing else.
 */
async function ReserveFormWithModel({
  models,
  searchParams,
}: {
  models: readonly ReserveModelOption[];
  searchParams: PageProps<"/reserve">["searchParams"];
}) {
  const requestedModel = (await searchParams)?.model;
  const defaultModelSlug =
    typeof requestedModel === "string" &&
    models.some((model) => model.slug === requestedModel)
      ? requestedModel
      : undefined;

  return <ReserveForm models={models} defaultModelSlug={defaultModelSlug} />;
}

/**
 * The Reserve page (spec §10): the front-end reservation experience and the
 * concierge's contact details. This is a server component - it reads the
 * lineup from the repository and hands the form its model options; the form
 * itself is the client island. There is no backend: `submitReservation` in
 * `ReserveForm` is the documented seam, and a successful submit lands on the
 * static confirmation state.
 *
 * `/reserve?model=<slug>` (the reserve CTA on every model page) pre-selects
 * that model; an unknown slug is ignored.
 */
export default async function ReservePage({
  searchParams,
}: PageProps<"/reserve">) {
  const models = await localCars.list();
  const options = models.map(({ slug, name }) => ({ slug, name }));

  return (
    <section data-reserve-page="" className="relative">
      <div className="mx-auto w-full max-w-[1600px] px-6 pb-[clamp(5rem,14vh,10rem)] pt-[clamp(4rem,12vh,9rem)] md:px-12">
        <header>
          <SectionLabel index="01">Reserve</SectionLabel>

          <div className="mt-10 flex flex-col gap-10 md:mt-14 md:flex-row md:items-end md:justify-between">
            <MaskText
              as="h1"
              lines={["Reserve", "yours."]}
              className="font-serif text-[clamp(3rem,min(11vw,16svh),10rem)] italic leading-[0.9] tracking-[-0.01em] text-porcelain"
            />
            <p className="max-w-xs text-sm leading-relaxed text-mist md:pb-4">
              Four cars, one silence. Leave a name, and the concierge will do
              the rest.
            </p>
          </div>
        </header>

        <div className="mt-[clamp(3rem,8vh,6rem)] grid gap-16 border-t border-graphite/40 pt-[clamp(2.5rem,6vh,5rem)] md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7">
            <Suspense fallback={<ReserveForm models={options} />}>
              <ReserveFormWithModel
                models={options}
                searchParams={searchParams}
              />
            </Suspense>
          </div>

          <aside
            aria-labelledby="concierge-title"
            className="md:col-span-4 md:col-start-9"
          >
            <h2
              id="concierge-title"
              className="text-[0.6875rem] uppercase tracking-[0.3em] text-mist"
            >
              The Concierge
            </h2>

            <dl className="mt-8 flex flex-col gap-6 text-sm">
              <div>
                <dt className="text-[0.625rem] uppercase tracking-[0.25em] text-mist/70">
                  Email
                </dt>
                <dd className="mt-2">
                  <a
                    href="mailto:concierge@veyra.com"
                    className="text-porcelain transition-colors duration-[var(--dur-fast)] hover:text-champagne"
                  >
                    concierge@veyra.com
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-[0.625rem] uppercase tracking-[0.25em] text-mist/70">
                  Telephone
                </dt>
                <dd className="mt-2">
                  <a
                    href="tel:+14155550134"
                    className="text-porcelain transition-colors duration-[var(--dur-fast)] hover:text-champagne"
                  >
                    +1 (415) 555-0134
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-[0.625rem] uppercase tracking-[0.25em] text-mist/70">
                  Hours
                </dt>
                <dd className="mt-2 text-mist">
                  Monday to Friday, 9:00-18:00 PT
                </dd>
              </div>

              <div>
                <dt className="text-[0.625rem] uppercase tracking-[0.25em] text-mist/70">
                  Viewing
                </dt>
                <dd className="mt-2 leading-relaxed text-mist">
                  By appointment. Every car is seen in person before it is
                  ordered.
                </dd>
              </div>
            </dl>

            <blockquote className="mt-10 border-t border-graphite/40 pt-6 font-serif text-xl italic leading-snug text-porcelain">
              A reservation is a conversation, not a checkout.
            </blockquote>
          </aside>
        </div>
      </div>
    </section>
  );
}
