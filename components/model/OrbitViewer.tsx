"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { ImageRef } from "@/content/models";

export interface OrbitViewerProps {
  name: string;
  frames: ImageRef[];
}

/**
 * A hyperrealistic 360 turntable. Drag horizontally (or use the controls) to
 * rotate through ordered studio frames. The frames are real imagery - no WebGL,
 * no fake motion - so reduced motion is not a separate mode; the view is a set
 * of photographs either way.
 */
export function OrbitViewer({ name, frames }: OrbitViewerProps) {
  const [index, setIndex] = useState(0);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const count = frames.length;
  const frame = frames[index] ?? frames[0];

  const wrap = useCallback(
    (value: number) => ((value % count) + count) % count,
    [count],
  );

  const step = useCallback(
    (direction: -1 | 1) => {
      setIndex((current) => wrap(current + direction));
    },
    [wrap],
  );

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    drag.current = { x: event.clientX, start: index };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state) return;
    // ~40px per frame gives a deliberate, weighted feel.
    const shift = Math.trunc((event.clientX - state.x) / 40);
    if (shift !== 0) {
      setIndex(wrap(state.start - shift));
    }
  };

  const onPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  if (count === 0 || !frame) return null;

  return (
    <section
      data-orbit-viewer=""
      className="relative border-t border-graphite/40 bg-obsidian"
    >
      <div className="mx-auto w-full max-w-[1600px] px-6 py-[clamp(4rem,12vh,8rem)] md:px-12">
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <SectionLabel index="04">Orbit</SectionLabel>
            <h2 className="mt-6 text-[clamp(2.25rem,5vw,4.5rem)] font-light leading-[0.95] tracking-[-0.02em] text-porcelain">
              Every <em className="font-serif italic">angle.</em>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-mist md:pb-2">
            A full turn around the {name}. Drag to rotate, or use the controls.
          </p>
        </header>

        <figure className="mt-12 md:mt-16">
          <div
            data-orbit-stage=""
            className="relative touch-none select-none overflow-hidden border border-graphite/60 bg-ink"
            style={{ aspectRatio: `${frame.width} / ${frame.height}` }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
          >
            <div aria-hidden="true" className="absolute inset-0">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_78%,rgba(200,180,140,0.12),transparent_70%)]" />
            </div>

            {frames.map((item, i) => {
              const active = i === index;
              return (
                <div
                  key={item.src}
                  data-orbit-frame={i}
                  aria-hidden={active ? undefined : true}
                  className={[
                    "absolute inset-0",
                    active ? "opacity-100" : "opacity-0",
                  ].join(" ")}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 1600px) 100vw, 1600px"
                    className="object-cover"
                    draggable={false}
                    priority={i === 0}
                  />
                </div>
              );
            })}

            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-obsidian/50 to-transparent"
            />
            <p className="sr-only" aria-live="polite">
              Viewing {name}, angle {index + 1} of {count}. {frame.alt}
            </p>
          </div>

          <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-graphite/40 pt-4">
            <span className="text-[0.625rem] uppercase tracking-[0.3em] text-mist">
              {name} / 360° view
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                data-orbit-prev=""
                aria-label="Rotate view left"
                onClick={() => step(-1)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center border border-graphite/60 px-4 text-[0.625rem] uppercase tracking-[0.2em] text-mist transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] hover:border-champagne/50 hover:text-porcelain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne/50 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
              >
                Rotate left
              </button>
              <span className="min-w-[4.5rem] text-center text-[0.625rem] tabular-nums tracking-[0.2em] text-champagne">
                {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
              <button
                type="button"
                data-orbit-next=""
                aria-label="Rotate view right"
                onClick={() => step(1)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center border border-graphite/60 px-4 text-[0.625rem] uppercase tracking-[0.2em] text-mist transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] hover:border-champagne/50 hover:text-porcelain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne/50 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
              >
                Rotate right
              </button>
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
