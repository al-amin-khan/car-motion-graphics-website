"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SpecRow } from "@/components/ui/SpecRow";
import type { CarModel, Spec } from "@/content/models";
import { formatCounter, parseSpecNumber } from "@/lib/motion/counter";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useNearViewport } from "@/lib/motion/useNearViewport";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * The counters, in reading order, keyed by their spec label. The value and
 * unit always come from the content model - this list only decides which
 * figures earn the large type and to how many decimals they count.
 */
const COUNTERS = [
  { label: "0-60 mph", decimals: 1 },
  { label: "Range", decimals: 0 },
  { label: "Top speed", decimals: 0 },
  { label: "Peak power", decimals: 0 },
] as const;

function findSpec(model: CarModel, label: string): Spec | undefined {
  return [...model.keySpecs, ...model.performanceSpecs].find(
    (spec) => spec.label === label,
  );
}

interface Metric {
  label: string;
  unit?: string;
  value: number;
  decimals: number;
}

/**
 * Performance - beat 7 of the home choreography.
 *
 * Large tabular numbers are scrubbed up by scroll progress through a proxy
 * value: each figure decelerates on a power-out curve, never spinning like a
 * slot machine, and keeps a fixed decimal width (formatCounter) so the line
 * never jumps. Units are champagne, the rest of the digits porcelain.
 *
 * The server HTML carries the final values; the zero start state only exists
 * once the browser timeline runs. Reduced motion: no scrub, no reset - the
 * numbers stay at their final state.
 */
export function Performance({ model }: { model: CarModel }) {
  registerGsap();

  const section = useRef<HTMLElement>(null);
  const figures = useRef<HTMLDListElement>(null);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  const near = useNearViewport(section);

  const metrics: Metric[] = COUNTERS.flatMap(({ label, decimals }) => {
    const spec = findSpec(model, label);
    const value = spec ? parseSpecNumber(spec.value) : null;
    return spec && value !== null
      ? [{ label: spec.label, unit: spec.unit, value, decimals }]
      : [];
  });

  const usedLabels = new Set(metrics.map((metric) => metric.label));
  const remainingSpecs = model.performanceSpecs.filter(
    (spec) => !usedLabels.has(spec.label),
  );

  useGSAP(
    () => {
      if (!near || reducedMotion) return;
      // Lite devices keep the server-rendered final figures: no per-frame
      // counter writes during the scroll.
      if (lite || deviceLite()) return;

      const sectionEl = section.current;
      if (!sectionEl || !figures.current) return;

      const counters = Array.from(
        sectionEl.querySelectorAll<HTMLElement>("[data-counter]"),
      );
      if (!counters.length) return;

      // The count is bound to the figures themselves, not the whole section:
      // they finish while the numbers are still well inside the viewport.
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: figures.current,
          start: "top 85%",
          end: "bottom 60%",
          scrub: 0.2,
        },
      });

      counters.forEach((el, index) => {
        const target = Number(el.dataset.target);
        const decimals = Number(el.dataset.decimals ?? 0);
        if (!Number.isFinite(target)) return;

        const state = { value: 0 };
        el.textContent = formatCounter(0, decimals);
        timeline.to(
          state,
          {
            value: target,
            ease: "power2.out",
            duration: 1,
            onUpdate: () => {
              const next = formatCounter(state.value, decimals);
              if (el.textContent !== next) el.textContent = next;
            },
          },
          index * 0.12,
        );
      });

      // If motion is turned off mid-scroll the timeline is reverted; put the
      // final figures back since the text was set outside React.
      return () => {
        counters.forEach((el) => {
          el.textContent = formatCounter(
            Number(el.dataset.target),
            Number(el.dataset.decimals ?? 0),
          );
        });
      };
    },
    { scope: section, dependencies: [near, reducedMotion, lite], revertOnUpdate: true },
  );

  return (
    <section
      ref={section}
      data-performance=""
      className="relative overflow-hidden border-t border-graphite/40 bg-obsidian"
    >
      <div className="mx-auto w-full max-w-[1600px] px-6 py-[clamp(5rem,14vh,9rem)] md:px-12">
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
          <div>
            <SectionLabel index="06">Performance</SectionLabel>
            <h2 className="mt-6 max-w-3xl text-[clamp(2.5rem,6vw,5.5rem)] font-light leading-[0.95] tracking-[-0.03em] text-porcelain">
              From rest to sixty.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-mist">
            {model.name} / {model.tagline}
          </p>
        </header>

        <dl
          ref={figures}
          className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4 md:mt-20"
        >
          {metrics.map((metric) => (
            <div key={metric.label} className="border-t border-graphite pt-6">
              <dt className="text-[0.6875rem] uppercase tracking-[0.25em] text-mist">
                {metric.label}
              </dt>
              <dd className="mt-5 flex items-baseline gap-2">
                <span
                  data-counter=""
                  data-target={metric.value}
                  data-decimals={metric.decimals}
                  className="text-[clamp(3.25rem,7vw,6.25rem)] font-light leading-none tracking-[-0.03em] tabular-nums text-porcelain"
                >
                  {formatCounter(metric.value, metric.decimals)}
                </span>
                {metric.unit ? (
                  <span className="text-xs uppercase tracking-[0.2em] text-champagne">
                    {metric.unit}
                  </span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>

        {remainingSpecs.length ? (
          <div className="mt-20 grid gap-x-16 md:grid-cols-2">
            {remainingSpecs.map((spec) => (
              <SpecRow key={spec.label} spec={spec} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
