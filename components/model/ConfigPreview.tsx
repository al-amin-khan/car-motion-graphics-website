"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { CarModel } from "@/content/models";
import { LightFormFallback } from "@/components/model/LightFormFallback";
import type { Configurator3DHandle } from "@/components/model/Configurator3D";
import { WHEEL_OPTIONS, type WheelId } from "@/lib/configurator/wheels";
import { useDeviceLite } from "@/lib/motion/device";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * The configurator boundary (spec §17): "static" renders the photographic
 * composition below; "gltf" is the opt-in 3D light-form study. The static
 * photographic path remains the default, and the 3D study mounts only after an
 * explicit user action on a capable device.
 */
export type ConfiguratorMode = "static" | "gltf";

const emptySubscribe = () => () => {};
const getMountedSnapshot = () => true;
const getMountedServerSnapshot = () => false;

const Configurator3D = dynamic(
  () =>
    import("@/components/model/Configurator3D").then(
      (module) => module.Configurator3D,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_78%,rgba(200,180,140,0.08),transparent_70%)]"
      />
    ),
  },
);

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
 *
 * In `mode="gltf"` on a capable, mounted, non-reduced-motion device, a toggle
 * offers the 3D light-form study. The canvas stays out of the tree until then.
 */
export function ConfigPreview({
  model,
  mode = "static",
}: ConfigPreviewProps) {
  const [colorId, setColorId] = useState(model.colors[0].id);
  const [trimId, setTrimId] = useState(model.trims[0].id);
  const [wheelId, setWheelId] = useState<WheelId>(WHEEL_OPTIONS[0].id);
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const [view3d, setView3d] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const viewerRef = useRef<Configurator3DHandle>(null);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    getMountedSnapshot,
    getMountedServerSnapshot,
  );
  const reducedMotion = useReducedMotion();
  const deviceLite = useDeviceLite();

  // Derived with a fallback, not reset in an effect: the route can switch
  // models without remounting this island, and a stale id must not blank it.
  const color =
    model.colors.find((option) => option.id === colorId) ?? model.colors[0];
  const trim =
    model.trims.find((option) => option.id === trimId) ?? model.trims[0];
  const wheel =
    WHEEL_OPTIONS.find((option) => option.id === wheelId) ?? WHEEL_OPTIONS[0];
  const price = model.priceFrom + trim.priceDelta;

  const capable = mounted && !reducedMotion && !deviceLite;
  const active3d = mode === "gltf" && view3d;
  const showFallback = unsupported || !capable;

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
            <SectionLabel index="06">Configure</SectionLabel>
            <h2 className="mt-6 text-[clamp(2.25rem,5vw,4.5rem)] font-light leading-[0.95] tracking-[-0.02em] text-porcelain">
              Make it <em className="font-serif italic">yours.</em>
            </h2>
          </div>
          <div className="max-w-xs md:pb-2">
            <p className="text-sm leading-relaxed text-mist">
              Paint, trim, wheels - the car as you would order it, held still
              until you choose.
            </p>
            {mode === "gltf" && capable && !view3d ? (
              <button
                type="button"
                data-config-3d-toggle=""
                onClick={() => {
                  setUnsupported(false);
                  setView3d(true);
                }}
                className="mt-5 inline-flex min-h-11 items-center border border-graphite/60 px-4 text-[0.625rem] uppercase tracking-[0.25em] text-mist transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] hover:border-champagne/50 hover:text-porcelain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne/50 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
              >
                View as 3D study
              </button>
            ) : null}
          </div>
        </header>

        <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-12 md:gap-10">
          {active3d ? (
            <div className="md:col-span-6">
              <div
                data-config-3d-stage=""
                className="relative overflow-hidden border border-graphite/60 bg-ink"
                style={{
                  aspectRatio: `${color.heroVariant.width} / ${color.heroVariant.height}`,
                }}
              >
                <div aria-hidden="true" className="absolute inset-0">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_78%,rgba(200,180,140,0.14),transparent_70%)]" />
                  <div className="absolute inset-x-[14%] bottom-[24%] h-px bg-gradient-to-r from-transparent via-champagne/40 to-transparent" />
                </div>
                {showFallback ? (
                  <LightFormFallback
                    segment={model.segment}
                    tint={color.hex}
                    className="absolute inset-0 h-full w-full p-[8%]"
                  />
                ) : (
                  <Configurator3D
                    ref={viewerRef}
                    segment={model.segment}
                    paintHex={color.hex}
                    trimId={trim.id}
                    baseTrimId={model.trims[0].id}
                    wheelId={wheel.id}
                    modelUrl={model.model3d?.modelUrl}
                    onUnsupported={() => setUnsupported(true)}
                  />
                )}
                <p className="sr-only">
                  3D view of the {model.name} in {color.name}. Use the rotation
                  controls to turn the model.
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-graphite/40 pt-4">
                <button
                  type="button"
                  data-config-3d-step-left=""
                  onClick={() => viewerRef.current?.step(-1)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowLeft") {
                      event.preventDefault();
                      viewerRef.current?.step(-1);
                    }
                  }}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center border border-graphite/60 px-4 text-[0.625rem] uppercase tracking-[0.2em] text-mist transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] hover:border-champagne/50 hover:text-porcelain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne/50 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
                >
                  Rotate left
                </button>
                <button
                  type="button"
                  data-config-3d-step-right=""
                  onClick={() => viewerRef.current?.step(1)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowRight") {
                      event.preventDefault();
                      viewerRef.current?.step(1);
                    }
                  }}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center border border-graphite/60 px-4 text-[0.625rem] uppercase tracking-[0.2em] text-mist transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] hover:border-champagne/50 hover:text-porcelain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne/50 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
                >
                  Rotate right
                </button>
                <button
                  type="button"
                  data-config-3d-exit=""
                  onClick={() => {
                    setView3d(false);
                    setUnsupported(false);
                  }}
                  className="inline-flex min-h-11 items-center justify-center border border-champagne/30 px-4 text-[0.625rem] uppercase tracking-[0.2em] text-champagne transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] hover:border-champagne/60 hover:text-porcelain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne/50 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
                >
                  Exit 3D study
                </button>
              </div>
            </div>
          ) : (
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
          )}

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

