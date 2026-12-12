"use client";

import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { CarModel, ImageRef } from "@/content/models";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * The editorial rhythm of the gallery: wide, narrow (dropped), wide and
 * right-shifted. Static class strings - Tailwind cannot see interpolations.
 */
const GALLERY_SPANS = [
  "md:col-span-7",
  "md:col-span-5 md:mt-32",
  "md:col-span-7 md:col-start-6",
] as const;

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** "16:9" / "4:5" from the declared pixel dimensions - never a guess. */
function ratioLabel({ width, height }: ImageRef) {
  const divisor = gcd(width, height);
  return `${width / divisor}:${height / divisor}`;
}

/**
 * The gallery - three views per model with a parallax drift and captions.
 *
 * Each plate reserves its declared aspect ratio from the `ImageRef`, so a
 * failed image leaves the layout and the alt copy intact (ADR 0006). The
 * parallax moves only the media layer inside an overscanned frame
 * (transform-only); reduced motion keeps every plate static.
 */
export function Gallery({ model }: { model: CarModel }) {
  registerGsap();

  const root = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  // Keyed by src: the route can switch models without remounting.
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());

  const markFailed = (src: string) =>
    setFailed((current) => new Set(current).add(src));

  useGSAP(
    () => {
      if (reducedMotion) return;
      // Lite devices keep the plates static: no per-frame parallax writes.
      if (lite || deviceLite()) return;

      const media = gsap.utils.toArray<HTMLElement>(
        "[data-gallery-media]",
        root.current,
      );
      media.forEach((layer) => {
        gsap.fromTo(
          layer,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: layer.closest("[data-gallery-plate]"),
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    {
      scope: root,
      dependencies: [reducedMotion, lite, model.slug],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={root}
      data-gallery=""
      className="relative border-t border-graphite/40"
    >
      <div className="mx-auto w-full max-w-[1600px] px-6 py-[clamp(4rem,12vh,8rem)] md:px-12">
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <SectionLabel index="03">Gallery</SectionLabel>
            <h2 className="mt-6 text-[clamp(2.25rem,5vw,4.5rem)] font-light leading-[0.95] tracking-[-0.02em] text-porcelain">
              Seen <em className="font-serif italic">closely.</em>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-mist md:pb-2">
            Three views of the {model.name} - the whole car, one detail, and the
            room it makes for you.
          </p>
        </header>

        <ol className="mt-12 grid grid-cols-1 gap-y-14 md:mt-20 md:grid-cols-12 md:gap-x-10 md:gap-y-24">
          {model.gallery.map((image, index) => (
            <li
              key={image.src}
              className={GALLERY_SPANS[index % GALLERY_SPANS.length]}
            >
              <figure data-gallery-item="">
                <div
                  data-gallery-plate=""
                  className="relative overflow-hidden border border-graphite/60 bg-ink"
                  style={{ aspectRatio: `${image.width} / ${image.height}` }}
                >
                  {/* The atmosphere behind the image: always present, so a
                      missing image can never collapse the plate. */}
                  <div aria-hidden="true" className="absolute inset-0">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_75%,rgba(200,180,140,0.12),transparent_70%)]" />
                    <div className="absolute inset-x-[14%] bottom-[22%] h-px bg-gradient-to-r from-transparent via-champagne/30 to-transparent" />
                    <p className="absolute bottom-4 right-5 font-serif text-[clamp(3rem,8vw,6rem)] italic leading-none text-champagne/[0.08]">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                  </div>

                  {failed.has(image.src) ? (
                    // The declared image is missing: the alt copy stays
                    // readable instead of vanishing with a broken <img>.
                    <p
                      data-gallery-fallback=""
                      className="absolute inset-x-6 bottom-6 max-w-md text-[0.625rem] leading-relaxed tracking-[0.08em] text-mist/80"
                    >
                      {image.alt}
                    </p>
                  ) : (
                    <div
                      data-gallery-media=""
                      className="absolute -inset-y-[6%] inset-x-0"
                    >
                      <Image
                        src={image.src}
                        alt={image.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 60vw"
                        className="object-cover"
                        onError={() => markFailed(image.src)}
                      />
                    </div>
                  )}
                </div>

                <figcaption className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-graphite/40 pt-4 text-[0.625rem] uppercase tracking-[0.3em] text-mist">
                  <span>
                    {model.name} / {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="tabular-nums text-champagne">
                    {ratioLabel(image)}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
