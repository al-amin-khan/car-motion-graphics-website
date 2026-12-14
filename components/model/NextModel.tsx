"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HandoffView } from "@/components/motion/CarHandoff";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { CarModel } from "@/content/models";

const SEGMENT_LABEL: Record<CarModel["segment"], string> = {
  hypercar: "Hypercar",
  sedan: "Sedan",
  suv: "SUV",
  gt: "Grand Tourer",
};

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0 transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-expo)] group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
    >
      <path
        d="M4 12h15m-5-5 5 5-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

/**
 * The next-model handoff - the last beat of the model page (design §12.7).
 *
 * The whole plate is a link to the next car in lineup order (cyclic, from the
 * repository) and its image is the handoff source: the same car then arrives
 * in that model's hero. A failed image keeps the plate, its atmosphere and the
 * alt copy (ADR 0006).
 */
export function NextModel({ next, index = "07" }: { next: CarModel; index?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <section
      data-next-model=""
      aria-labelledby="next-model-heading"
      className="relative border-t border-graphite/40 bg-ink"
    >
      <Link
        href={`/models/${next.slug}`}
        data-handoff={next.slug}
        className="group relative block overflow-hidden"
      >
        <div className="relative flex min-h-[62svh] flex-col justify-between overflow-hidden p-6 pb-10 md:min-h-[70svh] md:p-12">
          {/* The atmosphere the car sits in: always present, so a missing
              image can never collapse the plate. */}
          <div className="absolute inset-0">
            <div aria-hidden="true" className="absolute inset-0">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_80%,rgba(200,180,140,0.16),transparent_70%)]" />
              <div className="absolute inset-x-[14%] bottom-[30%] h-px bg-gradient-to-r from-transparent via-champagne/40 to-transparent" />
            </div>

            {failed ? (
              <p className="absolute inset-x-6 bottom-6 max-w-lg text-[0.625rem] leading-relaxed tracking-[0.08em] text-mist/80 md:inset-x-12">
                {next.hero.alt}
              </p>
            ) : (
              <HandoffView name={`car-${next.slug}`}>
                <Image
                  data-handoff-source={next.slug}
                  src={next.hero.src}
                  alt={next.hero.alt}
                  fill
                  sizes="100vw"
                  className="object-cover transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out-expo)] group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  onError={() => setFailed(true)}
                />
              </HandoffView>
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/50 to-obsidian/10"
            />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-6">
            <SectionLabel index={index}>Next</SectionLabel>
            <p className="text-[0.625rem] uppercase tracking-[0.3em] text-mist">
              {SEGMENT_LABEL[next.segment]}
            </p>
          </div>

          <div className="relative z-10">
            <p className="text-[0.625rem] uppercase tracking-[0.3em] text-mist">
              Continue the lineup
            </p>
            <h2
              id="next-model-heading"
              className="mt-4 text-[clamp(2.75rem,9vw,8rem)] font-light uppercase leading-[0.88] tracking-[-0.03em] text-porcelain"
            >
              {next.name}
            </h2>
            <p className="mt-4 max-w-md font-serif text-lg italic leading-snug text-mist md:text-xl">
              {next.tagline}
            </p>
            <span className="mt-8 inline-flex items-center gap-4 border-b border-champagne/40 pb-2 text-[0.6875rem] uppercase tracking-[0.3em] text-porcelain transition-colors duration-[var(--dur-fast)] group-hover:text-glow">
              View {next.name}
              <Arrow />
            </span>
          </div>
        </div>
      </Link>
    </section>
  );
}
