"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useRef } from "react";
import { MaskText } from "@/components/motion/MaskText";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useNearViewport } from "@/lib/motion/useNearViewport";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * The Invitation - beat 9 and the closing act of the home page: the last word
 * before the footer's oversized, viewport-clipped wordmark. The headline is a
 * masked scroll reveal; the CTA block rises and its champagne rule draws with
 * the scroll, both on a scrubbed timeline (mass, not a snap).
 *
 * Reduced motion: no scrub at all - headline, rule and CTA are in their final,
 * readable state. The /reserve route is the CTA's destination.
 */
export function Invitation() {
  registerGsap();

  const section = useRef<HTMLElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const rule = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  const near = useNearViewport(section);

  useGSAP(
    () => {
      if (!near || reducedMotion) return;
      // Lite devices keep the final state - rule drawn, CTA in place - with
      // no scrubbed writes per frame.
      if (lite || deviceLite()) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: cta.current,
          start: "top 92%",
          end: "top 55%",
          scrub: 0.2,
        },
      });

      timeline
        .fromTo(rule.current, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0)
        .from(
          cta.current,
          { y: 28, autoAlpha: 0, duration: 1, ease: "expo.out" },
          0.1,
        );
    },
    { scope: section, dependencies: [near, reducedMotion, lite], revertOnUpdate: true },
  );

  return (
    <section
      ref={section}
      data-invitation=""
      className="relative overflow-hidden border-t border-graphite/40 bg-obsidian"
    >
      <div className="mx-auto w-full max-w-[1600px] px-6 pb-[clamp(3rem,8vh,6rem)] pt-[clamp(5rem,16vh,10rem)] md:px-12">
        <SectionLabel index="08">Invitation</SectionLabel>

        <div className="mt-[clamp(3rem,10vh,7rem)] flex flex-col gap-12 md:flex-row md:items-end md:justify-between">
          <MaskText
            as="h2"
            trigger="scroll"
            lines={["Silence,", "reserved."]}
            className="font-serif text-[clamp(3rem,min(11vw,16svh),10rem)] italic leading-[0.9] tracking-[-0.01em] text-porcelain"
          />

          <div
            ref={cta}
            data-invitation-cta=""
            className="flex w-full max-w-sm flex-col gap-8 md:items-end md:text-right"
          >
            <div
              ref={rule}
              data-invitation-rule=""
              aria-hidden="true"
              className="h-px w-full origin-left bg-champagne/40"
            />
            <p className="text-sm leading-relaxed text-mist">
              Four cars, one silence. The collection is open for reservation.
            </p>
            <Button asChild variant="solid">
              <Link href="/reserve">Reserve yours</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
