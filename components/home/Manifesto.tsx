"use client";

import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { MaskText } from "@/components/motion/MaskText";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { ImageRef } from "@/content/models";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useNearViewport } from "@/lib/motion/useNearViewport";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

export function Manifesto({ detail }: { detail: ImageRef }) {
  registerGsap();
  const section = useRef<HTMLElement>(null);
  const lite = useDeviceLite();
  const near = useNearViewport(section);
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);

  useGSAP(
    () => {
      if (!near || reduced || lite || deviceLite()) return;
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.2,
          },
        })
        .fromTo(
          "[data-wheel]",
          { clipPath: "inset(0 0 95% 0)" },
          { clipPath: "inset(0 0 0% 0)", duration: 0.43, ease: "power2.out" },
          0,
        )
        .fromTo(
          "[data-detail]",
          { scale: 1.25, yPercent: -6 },
          { scale: 1.08, yPercent: 3, duration: 1, ease: "none" },
          0,
        )
        .to(
          "[data-wheel]",
          { yPercent: 12, opacity: 0, duration: 0.28, ease: "none" },
          0.72,
        );
    },
    { scope: section, dependencies: [near, reduced, lite], revertOnUpdate: true },
  );

  return (
    <section
      ref={section}
      id="manifesto"
      data-manifesto=""
      className="relative overflow-hidden bg-obsidian"
    >
      <h2 className="sr-only">Manifesto</h2>
      <div className="relative mx-auto max-w-[1600px] px-6 py-[14svh] md:px-12">
        <SectionLabel index="02">Manifesto</SectionLabel>
        <div
          data-wheel=""
          className="absolute right-0 top-[24%] aspect-[4/5] w-[80%] overflow-hidden md:top-[9%] md:w-[51%]"
          style={{
            maskImage:
              "linear-gradient(transparent, black 14%, black 74%, transparent), linear-gradient(90deg, transparent, black 16%)",
            maskComposite: "intersect",
          }}
        >
          <div data-detail="" className="absolute inset-0">
            {failed ? (
              <p className="absolute inset-x-6 top-1/2 text-sm text-mist">
                {detail.alt}
              </p>
            ) : (
              <Image
                {...detail}
                alt={detail.alt}
                sizes="(max-width: 767px) 80vw, 51vw"
                onError={() => setFailed(true)}
              />
            )}
          </div>
          <div className="absolute inset-0 bg-linear-to-t from-obsidian via-transparent to-obsidian/60" />
          <div className="absolute -inset-1 bg-linear-to-r from-obsidian via-transparent to-transparent" />
        </div>
        <div className="relative mt-[10svh]">
          <MaskText
            as="p"
            trigger="scroll"
            split="word"
            lines={["Weight,", "removed."]}
            className="text-[clamp(3.25rem,12vw,12rem)] font-light leading-[0.94] tracking-[-0.055em] text-porcelain"
          />
        </div>
        <div className="relative mt-[clamp(13rem,23vw,23rem)] flex justify-end md:pr-[6%]">
          <MaskText
            as="p"
            trigger="scroll"
            split="word"
            lines={["Noise is a", "design flaw."]}
            className="text-right font-serif text-[clamp(3.5rem,10vw,10rem)] italic leading-[0.98] tracking-[-0.01em] text-porcelain"
          />
        </div>
      </div>
    </section>
  );
}
