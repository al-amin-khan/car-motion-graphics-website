"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useRef, useState, Component, type ReactNode } from "react";
import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { CarModel } from "@/content/models";
import { useNearViewport } from "@/lib/motion/useNearViewport";
import type { Configurator3DHandle } from "@/components/model/Configurator3D";
import { WHEEL_OPTIONS, type WheelId } from "@/lib/configurator/wheels";
import { useDeviceLite } from "@/lib/motion/device";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

export type ConfiguratorMode = "static" | "gltf";

// Keep the photograph and the configuration form alive on chunk or renderer errors.
class ViewerBoundary extends Component<{ children: ReactNode; onError: () => void }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const Configurator3D = dynamic(
  () =>
    import("@/components/model/Configurator3D").then(
      (module) => module.Configurator3D,
    ),
  { ssr: false },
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

export function ConfigPreview({
  model,
  mode = "gltf",
}: ConfigPreviewProps) {
  const [colorId, setColorId] = useState(model.colors[0].id);
  const [trimId, setTrimId] = useState(model.trims[0].id);
  const [wheelId, setWheelId] = useState<WheelId>(WHEEL_OPTIONS[0].id);
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const stageRef = useRef<HTMLDivElement>(null);
  const near = useNearViewport(stageRef);
  const viewerRef = useRef<Configurator3DHandle>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const handleUnsupported = useCallback(() => setStatus("failed"), []);
  const handleReady = useCallback(() => setStatus("ready"), []);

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

  const modelUrl = mode === "gltf" ? model.model3d?.modelUrl : undefined;
  const active = !!modelUrl && near && !reducedMotion && !deviceLite && status !== "failed";
  // A capability change unmounts the canvas. Keep its replacement behind the
  // selected photograph until it has rendered its own first frame.
  if (!active && status === "ready") setStatus("loading");
  const ready = active && status === "ready";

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
            <SectionLabel index={model.orbit?.length ? "06" : "05"}>Configure</SectionLabel>
            <h2 className="mt-6 text-[clamp(2.25rem,5vw,4.5rem)] font-light leading-[0.95] tracking-[-0.02em] text-porcelain">
              Make it <em className="font-serif italic">yours.</em>
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-mist md:pb-2">
            Choose your paint, trim and wheels.
          </p>
        </header>

        <div className="mt-8 grid min-w-0 grid-cols-1 gap-9 md:mt-12">
          <figure className="min-w-0 self-start">
            <div
              ref={stageRef}
              data-config-stage=""
              data-config-3d-stage={active ? "" : undefined}
              className={`relative isolate overflow-hidden border border-graphite/60 bg-ink ${modelUrl ? "-mx-6 aspect-[3/2] sm:mx-0 sm:aspect-[9/5] lg:aspect-[21/10]" : "mx-auto max-w-2xl"}`}
              style={{
                aspectRatio: modelUrl ? undefined : `${color.heroVariant.width} / ${color.heroVariant.height}`,
              }}
            >
              <div aria-hidden={ready} className="absolute inset-0">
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
                          sizes="(max-width: 1600px) 100vw, 1504px"
                          className="object-cover object-[50%_56%]"
                          onError={() => markFailed(src)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              {active && (
                <div
                  className={`absolute inset-0 bg-obsidian transition-opacity duration-[var(--dur-base)] ${ready ? "opacity-100" : "pointer-events-none opacity-0"}`}
                >
                  <ViewerBoundary onError={handleUnsupported}>
                    <Configurator3D
                      ref={viewerRef}
                      segment={model.segment}
                      paintHex={color.hex}
                      trimId={trim.id}
                      baseTrimId={model.trims[0].id}
                      wheelId={wheel.id}
                      modelUrl={modelUrl}
                      onUnsupported={handleUnsupported}
                      onReady={handleReady}
                    />
                  </ViewerBoundary>
                </div>
              )}
              {ready && (
                <div
                  role="group"
                  aria-label={`Rotate ${model.name} in ${color.name}`}
                  onKeyDown={(event) => {
                    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                    event.preventDefault();
                    viewerRef.current?.step(event.key === "ArrowLeft" ? -1 : 1);
                  }}
                  className="absolute inset-x-0 bottom-1 flex items-center justify-center gap-3 text-porcelain sm:bottom-4"
                >
                  <button
                    type="button"
                    aria-label="Rotate left"
                    data-config-3d-step-left=""
                    className="grid size-11 place-items-center transition-colors hover:text-champagne"
                    onClick={() => viewerRef.current?.step(-1)}
                  >
                    <svg aria-hidden="true" width="24" height="14" viewBox="0 0 24 14" fill="none" stroke="currentColor">
                      <path d="M23 7H1m6-6L1 7l6 6" />
                    </svg>
                  </button>
                  <span className="text-[0.625rem] uppercase tracking-[0.2em]">Drag to rotate</span>
                  <button
                    type="button"
                    aria-label="Rotate right"
                    data-config-3d-step-right=""
                    className="grid size-11 place-items-center transition-colors hover:text-champagne"
                    onClick={() => viewerRef.current?.step(1)}
                  >
                    <svg aria-hidden="true" width="24" height="14" viewBox="0 0 24 14" fill="none" stroke="currentColor">
                      <path d="M1 7h22m-6-6 6 6-6 6" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
            <figcaption className="mt-4 flex min-h-6 flex-wrap items-baseline justify-between gap-x-3 gap-y-2 text-[0.625rem] uppercase tracking-[0.2em] text-mist">
              <span>{model.name} / {color.name}</span>
              <span role="status" className="text-champagne">
                {ready ? "360°" : active ? "Loading 3D…" : status === "failed" ? "3D unavailable" : wheel.name}
              </span>
            </figcaption>
          </figure>

          <div className="grid min-w-0 grid-cols-1 gap-x-10 gap-y-9 lg:grid-cols-12">
            <div data-config-control="paint" className="lg:col-span-2">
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

            <fieldset className="min-w-0 border-t border-graphite/40 pt-5 lg:col-span-5 lg:border-0">
              <legend className="text-[0.6875rem] uppercase tracking-[0.3em] text-mist">
                Trim
              </legend>

              <div>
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

            <fieldset className="min-w-0 border-t border-graphite/40 pt-5 lg:col-span-5 lg:border-0">
              <legend className="text-[0.6875rem] uppercase tracking-[0.3em] text-mist">
                Wheels
              </legend>
              {modelUrl && (
                <p className="text-xs text-mist">
                  The 3D view shows each finish on the Turbine wheel.
                </p>
              )}

              <div className="mt-4 grid grid-cols-3 gap-3">
                {WHEEL_OPTIONS.map((option) => {
                  const checked = option.id === wheel.id;

                  return (
                    <label
                      key={option.id}
                      className={[
                        "min-w-0 cursor-pointer border px-2 py-4 xl:px-4 transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-champagne",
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
              className="flex flex-wrap items-end justify-between gap-4 border-t border-champagne/30 pt-6 lg:col-span-12"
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
