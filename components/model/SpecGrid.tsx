import { SectionLabel } from "@/components/ui/SectionLabel";
import type { CarModel } from "@/content/models";

/**
 * The performance figures of one model, as a semantic description list:
 * `<dl>` of labelled rows (`dt` name, `dd` tabular value + champagne unit).
 *
 * A server component - nothing here animates in JS; the hairline under each
 * figure is a CSS-only hover flourish. Champagne stays an accent: the unit,
 * the section index and one hairline, nothing more.
 */
export function SpecGrid({ model }: { model: CarModel }) {
  return (
    <section data-spec-grid="" className="relative border-t border-graphite/40">
      <div className="mx-auto w-full max-w-[1600px] px-6 py-[clamp(4rem,12vh,8rem)] md:px-12">
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <SectionLabel index={model.orbit?.length ? "05" : "04"}>Performance</SectionLabel>
            <h2 className="mt-6 text-[clamp(2.25rem,5vw,4.5rem)] font-light leading-[0.95] tracking-[-0.02em] text-porcelain">
              The measure of <em className="font-serif italic">composure.</em>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-mist md:pb-2">
            Every figure below is a promise this car keeps - measured, not
            claimed.
          </p>
        </header>

        <dl
          data-spec-grid-list=""
          className="mt-12 grid grid-cols-1 gap-x-10 border-t border-graphite/50 sm:grid-cols-2 md:mt-16 md:grid-cols-3"
        >
          {model.performanceSpecs.map((spec) => (
            <div
              key={spec.label}
              className="group border-b border-graphite/50 py-8 md:pr-8"
            >
              <dt className="text-[0.6875rem] uppercase tracking-[0.25em] text-mist">
                {spec.label}
              </dt>
              <dd className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-light tracking-tight tabular-nums text-porcelain sm:text-5xl">
                  {spec.value}
                </span>
                {spec.unit ? (
                  <span className="text-xs uppercase tracking-[0.2em] text-champagne">
                    {spec.unit}
                  </span>
                ) : null}
              </dd>
              <span
                aria-hidden="true"
                className="mt-6 block h-px w-8 bg-champagne/30 transition-[width] duration-[var(--dur-slow)] ease-[var(--ease-out-expo)] group-hover:w-16 motion-reduce:transition-none"
              />
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
