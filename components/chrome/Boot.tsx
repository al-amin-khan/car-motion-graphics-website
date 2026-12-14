"use client";

import { useGSAP } from "@gsap/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import {
  REDUCED_MOTION_QUERY,
  useReducedMotion,
} from "@/lib/motion/useReducedMotion";

/**
 * The boot sequence, on the first paint of the home page: the wordmark draws
 * itself on in SVG stroke, a champagne rule fills, a tabular percentage counts.
 * Then the curtain lifts. 1.4s at most, skippable, and not rendered at all
 * under reduced motion - the page is simply there.
 *
 * Visual only (the wordmark is decorative, the percentage is aria-hidden);
 * the one interactive element is the Skip button, which is also bound to
 * Escape.
 */
export function Boot() {
  registerGsap();

  const overlay = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const rule = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [done, setDone] = useState(false);
  const reducedMotion = useReducedMotion();
  // The hook is false during SSR and hydration by design. Check the media
  // query directly as well so the curtain is never painted for a visitor who
  // asked for reduced motion - not even for one frame.
  const staticReduced =
    reducedMotion ||
    (typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia(REDUCED_MOTION_QUERY).matches);

  /** Jump the curtain to its end; the timeline's onComplete unmounts it. */
  const finish = useCallback(() => {
    const tl = timeline.current;
    if (tl && tl.progress() < 1) {
      tl.progress(1);
      return;
    }
    setDone(true);
  }, []);

  useGSAP(
    () => {
      if (staticReduced) return;

      const paths = mark.current?.querySelectorAll("path");
      paths?.forEach((path) => {
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      });

      const progress = { value: 0 };
      const tl = gsap.timeline({ onComplete: () => setDone(true) });
      timeline.current = tl;

      tl.to(
        paths ?? [],
        { strokeDashoffset: 0, duration: 0.8, ease: "expo.out", stagger: 0.05 },
        0,
      )
        .fromTo(
          rule.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.9, ease: "power2.inOut" },
          0,
        )
        .to(
          progress,
          {
            value: 100,
            duration: 0.9,
            ease: "power2.inOut",
            onUpdate: () => {
              if (counter.current) {
                counter.current.textContent = `${Math.round(progress.value)}%`;
              }
            },
          },
          0,
        )
        // Curtain lift: starts at 0.9s, lasts 0.5s - the boot is over at 1.4s.
        .to(
          overlay.current,
          { yPercent: -100, duration: 0.5, ease: "expo.inOut" },
          0.9,
        );

      return () => {
        timeline.current = null;
      };
    },
    { dependencies: [staticReduced], revertOnUpdate: true },
  );

  useEffect(() => {
    if (staticReduced) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [staticReduced, finish]);

  if (staticReduced || done) return null;

  return (
    <div
      ref={overlay}
      data-boot=""
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-10 bg-obsidian"
    >
      {/* No JS: the curtain could never lift, so never draw it. */}
      <noscript>
        <style>{`[data-boot] { display: none !important; }`}</style>
      </noscript>

      <div ref={mark} className="text-porcelain">
        <Wordmark className="h-5 w-auto" />
      </div>

      <div className="flex w-56 max-w-[70vw] flex-col gap-3">
        <div className="h-px w-full overflow-hidden bg-graphite">
          <div ref={rule} className="h-full w-full origin-left bg-champagne" />
        </div>
        <div className="flex items-center justify-between text-[0.625rem] uppercase tracking-[0.3em] text-mist">
          <span>Entering</span>
          <span
            ref={counter}
            aria-hidden="true"
            className="tabular-nums text-champagne"
          >
            0%
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={finish}
        className="absolute bottom-8 right-6 text-[0.625rem] uppercase tracking-[0.3em] text-mist transition-colors duration-[var(--dur-fast)] hover:text-porcelain md:right-12"
      >
        Skip
      </button>
    </div>
  );
}
