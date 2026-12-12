"use client";

import Image from "next/image";
import { useState } from "react";
import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { CarModel } from "@/content/models";

/**
 * The configurator boundary (spec §17): "static" renders the composition
 * below; "gltf" is reserved for the future lazy 3D viewer. Both modes render
 * nothing 3D today - the GLTF asset and viewer do not exist yet.
 */
export type ConfiguratorMode = "static" | "gltf";

interface WheelOption {
  id: string;
  name: string;
  detail: string;
}

/**
 * Wheel finishes are presentation-only in the static mode - the content model
 * has no wheel data yet, and the future GLTF configurator will own real wheel
 * geometry through the same boundary.
 */
const WHEEL_OPTIONS: readonly WheelOption[] = [
  { id: "turbine", name: "Turbine", detail: "21″ forged alloy" },
  { id: "aero", name: "Aero", detail: "22″ aero disc" },
  { id: "blade", name: "Blade", detail: "22″ ten-blade" },
];

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export interface ConfigPreviewProps {
  model: CarModel;
  mode?: ConfiguratorMode;
}

/**
 * The configuration preview - paint, trim, wheels - as UI only.
 *
 * Selecting a paint crossfades the stacked hero variants (opacity only, no
 * layout), the trim drives the displayed price (`priceFrom + priceDelta`,
 * formatted USD), and the wheel list is a selection without a 3D consequence.
 * A variant that fails to load keeps the plate's declared aspect ratio and
 * shows its alt copy instead (ADR 0006). Reduced motion removes the crossfade
 * transition; every state stays readable.
 */
export function ConfigPreview({
  model,
  mode = "static",
}: ConfigPreviewProps) {
  const [colorId, setColorId] = useState(model.colors[0].id);
  const [trimId, setTrimId] = useState(model.trims[0].id);
  const [wheelId, setWheelId] = useState(WHEEL_OPTIONS[0].id);
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());

  // Derived with a fallback, not reset in an effect: the route can switch
  // models without remounting this island, and a stale id must not blank it.
  const color =
    model.colors.find((option) => option.id === colorId) ?? model.colors[0];
  const trim =
    model.trims.find((option) => option.id === trimId) ?? model.trims[0];
  const wheel =
    WHEEL_OPTIONS.find((option) => option.id === wheelId) ?? WHEEL_OPTIONS[0];
  const price = model.priceFrom + trim.priceDelta;

  const markFailed = (src: string) =>
    setFailed((current) => new Set(current).add(src));

  return (
    <section
      data-config-preview=""
      data-configurator-mode={mode}
      className="relative border-t border-graphite/40 bg-obsidian"
    >
      <div className="mx-auto w-full max-w-[1600px] px-6 py-[clamp(4rem,12vh,8rem)] md:px-12">
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <SectionLabel index="05">Configure</SectionLabel>
            <h2 className="mt-6 text-[clamp(2.25rem,5vw,4.5rem)] font-light leading-[0.95] tracking-[-0.02em] text-porcelain">
              Make it <em className="font-serif italic">yours.</em>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-mist md:pb-2">
            Paint, trim, wheels - the car as you would order it, held still
            until you choose.
          </p>
        </header>

        <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-12 md:gap-10">
          <figure className="md:col-span-6">
            <div
              data-config-stage=""
              className="relative overflow-hidden border border-graphite/60 bg-ink"
              style={{
                aspectRatio: `${color.heroVariant.width} / ${color.heroVariant.height}`,
              }}
            >
              {/* The atmosphere behind the car: always present, so a missing
                  variant can never collapse the plate. */}
              <div aria-hidden="true" className="absolute inset-0">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_78%,rgba(200,180,140,0.14),transparent_70%)]" />
                <div className="absolute inset-x-[14%] bottom-[24%] h-px bg-gradient-to-r from-transparent via-champagne/40 to-transparent" />
              </div>

              {/* One stacked layer per paint; selection only toggles opacity. */}
              {model.colors.map((option) => {
                const selected = option.id === color.id;
                const src = option.heroVariant.src;

                return (
                  <div
                    key={option.id}
                    data-config-variant={option.id}
                    aria-hidden={selected ? undefined : true}
                    className={[
                      "absolute inset-0 transition-opacity duration-[var(--dur-slow)] ease-[var(--ease-out-expo)] motion-reduce:transition-none",
                      selected ? "opacity-100" : "opacity-0",
                    ].join(" ")}
                  >
                    {failed.has(src) ? (
                      // The declared variant is missing: the alt copy stays
                      // readable inside the plate instead of a broken <img>.
                      <p
                        data-config-fallback=""
                        className="absolute inset-x-6 bottom-6 max-w-md text-[0.625rem] leading-relaxed tracking-[0.08em] text-mist/80"
                      >
                        {option.heroVariant.alt}
                      </p>
                    ) : (
                      <Image
                        src={src}
                        alt={option.heroVariant.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                        onError={() => markFailed(src)}
                      />
                    )}
                  </div>
                );
              })}

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent"
              />
            </div>

            <figcaption className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-graphite/40 pt-4 text-[0.625rem] uppercase tracking-[0.3em] text-mist">
              <span>
                {model.name} / {color.name}
              </span>
              <span className="tabular-nums text-champagne">{wheel.name}</span>
            </figcaption>
          </figure>

          <div className="md:col-span-6 md:col-start-7">
            <div data-config-control="paint">
              <p className="text-[0.6875rem] uppercase tracking-[0.3em] text-mist">
                Paint
              </p>
              <div
                role="group"
                aria-label="Paint"
                className="mt-5 flex flex-wrap gap-3"
              >
                {model.colors.map((option) => (
                  <ColorSwatch
                    key={option.id}
                    color={option}
                    selected={option.id === color.id}
                    onSelect={(next) => setColorId(next.id)}
                  />
                ))}
              </div>
            </div>

            <fieldset className="mt-10 min-w-0 border-t border-graphite/40 pt-8">
              <legend className="text-[0.6875rem] uppercase tracking-[0.3em] text-mist">
                Trim
              </legend>

              <div className="mt-4">
                {model.trims.map((option) => {
                  const checked = option.id === trim.id;

                  return (
                    <label
                      key={option.id}
                      className="flex cursor-pointer items-center gap-4 border-b border-graphite/50 py-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-champagne"
                    >
                      <input
                        type="radio"
                        name={`trim-${model.slug}`}
                        value={option.id}
                        checked={checked}
                        onChange={() => setTrimId(option.id)}
                        className="size-3 shrink-0 appearance-none rounded-full border border-graphite checked:border-champagne checked:bg-champagne focus-visible:outline-none"
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={[
                            "block text-sm transition-colors duration-[var(--dur-base)]",
                            checked ? "text-porcelain" : "text-mist",
                          ].join(" ")}
                        >
                          {option.name}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-mist/80">
                          {option.highlights[0]}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-xs uppercase tracking-[0.2em] tabular-nums text-champagne">
                        {option.priceDelta === 0
                          ? "Included"
                          : `+ ${usd.format(option.priceDelta)}`}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-10 min-w-0 border-t border-graphite/40 pt-8">
              <legend className="text-[0.6875rem] uppercase tracking-[0.3em] text-mist">
                Wheels
              </legend>

              <div className="mt-4 grid grid-cols-3 gap-3">
                {WHEEL_OPTIONS.map((option) => {
                  const checked = option.id === wheel.id;

                  return (
                    <label
                      key={option.id}
                      className={[
                        "cursor-pointer border px-4 py-4 transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-champagne",
                        checked
                          ? "border-champagne/60 bg-champagne/[0.04]"
                          : "border-graphite/60 hover:border-graphite",
                      ].join(" ")}
                    >
                      <input
                        type="radio"
                        name={`wheel-${model.slug}`}
                        value={option.id}
                        checked={checked}
                        onChange={() => setWheelId(option.id)}
                        className="sr-only"
                      />
                      <span
                        className={[
                          "block text-sm",
                          checked ? "text-porcelain" : "text-mist",
                        ].join(" ")}
                      >
                        {option.name}
                      </span>
                      <span className="mt-1 block text-[0.625rem] uppercase tracking-[0.15em] text-mist/80">
                        {option.detail}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div
              data-config-summary=""
              className="mt-10 flex flex-wrap items-end justify-between gap-4 border-t border-champagne/30 pt-6"
            >
              <p className="text-[0.625rem] uppercase tracking-[0.3em] text-mist">
                As configured
                <span className="mt-2 block text-xs normal-case tracking-[0.05em] text-mist/80">
                  {trim.name} / {wheel.name}
                </span>
              </p>
              <p
                data-config-price=""
                aria-live="polite"
                className="text-2xl font-light tracking-tight tabular-nums text-porcelain md:text-3xl"
              >
                {usd.format(price)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
