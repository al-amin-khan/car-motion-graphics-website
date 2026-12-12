"use client";

import { useGSAP } from "@gsap/react";
import { Fragment, useRef, type ElementType } from "react";
import { deviceLite, useDeviceLite } from "@/lib/motion/device";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useNearViewport } from "@/lib/motion/useNearViewport";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

export interface MaskTextProps {
  /** The element to render, e.g. `"h1"`, `"p"`, `"blockquote"`. Defaults to `"p"`. */
  as?: ElementType;
  /**
   * The copy, already split into lines. Splitting is the caller's art
   * direction (and hand-rolled on purpose - no paid SplitText plugin).
   */
  lines: readonly string[];
  className?: string;
  /** Extra class for each inner line, when lines need their own type treatment. */
  lineClassName?: string;
  /** Seconds before the reveal starts - sequences the beat after the boot. */
  delay?: number;
  /** Seconds between masked tokens. The design language asks for 60-90ms. */
  stagger?: number;
  /**
   * What each mask wraps: a whole line (default) or every word. Word masks
   * give the manifesto its typographic beat.
   */
  split?: "line" | "word";
  /**
   * When the reveal plays: on mount (default, the hero) or scrubbed to the
   * scroll position (the manifesto).
   */
  trigger?: "mount" | "scroll";
}

/**
 * Line- or word-mask reveal: each token sits in an `overflow: hidden` track
 * and rises from below it. The server HTML is plain, fully readable text; the
 * hidden start state is only applied in the browser, right before the
 * animation - so no-JS and reduced-motion users always read the final state.
 */
export function MaskText({
  as = "p",
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.09,
  split = "line",
  trigger = "mount",
}: MaskTextProps) {
  registerGsap();

  const root = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const lite = useDeviceLite();
  const near = useNearViewport(root);
  const ready = trigger === "mount" || near;

  useGSAP(
    () => {
      if (!ready || reducedMotion) return;

      const masked = root.current?.querySelectorAll("[data-mask-inner]");
      if (!masked?.length) return;

      if (trigger === "scroll") {
        // Lite devices read the final state: the server HTML is already the
        // fully revealed text, so skipping the scrub loses nothing.
        if (lite || deviceLite()) return;

        gsap.fromTo(
          masked,
          { yPercent: 120 },
          {
            yPercent: 0,
            duration: 1.2,
            ease: "expo.out",
            stagger,
            scrollTrigger: {
              trigger: root.current,
              start: "top 85%",
              end: "bottom 45%",
              scrub: 0.2,
            },
          },
        );
        return;
      }

      gsap.from(masked, {
        yPercent: 120,
        duration: 1.2,
        ease: "expo.out",
        stagger,
        delay,
      });
    },
    {
      scope: root,
      dependencies: [ready, reducedMotion, delay, stagger, split, trigger, lite],
      revertOnUpdate: true,
    },
  );

  const Tag = as;

  return (
    <Tag ref={root} className={className}>
      {lines.map((line, index) =>
        split === "word" ? (
          <span
            key={index}
            className={["block", lineClassName].filter(Boolean).join(" ")}
          >
            {line
              .split(/\s+/)
              .filter(Boolean)
              .map((word, wordIndex, words) => (
                <Fragment key={wordIndex}>
                  {/* The padding/negative-margin pair keeps descenders from
                      being clipped by the mask track. */}
                  <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
                    <span data-mask-inner className="inline-block">
                      {word}
                    </span>
                  </span>
                  {wordIndex < words.length - 1 ? " " : null}
                </Fragment>
              ))}
          </span>
        ) : (
          <span
            key={index}
            className="block overflow-hidden pb-[0.12em] -mb-[0.12em]"
          >
            <span
              data-mask-inner
              className={["block", lineClassName].filter(Boolean).join(" ")}
            >
              {line}
            </span>
          </span>
        ),
      )}
    </Tag>
  );
}
