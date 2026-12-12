"use client";

import { useGSAP } from "@gsap/react";
import { useRef, type ElementType } from "react";
import { gsap, registerGsap } from "@/lib/motion/gsap";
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
  /** Seconds between lines. The design language asks for 60-90ms. */
  stagger?: number;
}

/**
 * Line-mask reveal: each line sits in an `overflow: hidden` track and rises
 * from below it. The server HTML is plain, fully readable text; the hidden
 * start state is only applied in the browser, right before the animation -
 * so no-JS and reduced-motion users always read the final state.
 */
export function MaskText({
  as = "p",
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.09,
}: MaskTextProps) {
  registerGsap();

  const root = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) return;

      const masked = root.current?.querySelectorAll("[data-mask-inner]");
      if (!masked?.length) return;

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
      dependencies: [reducedMotion, delay, stagger],
      revertOnUpdate: true,
    },
  );

  const Tag = as;

  return (
    <Tag ref={root} className={className}>
      {lines.map((line, index) => (
        // The bottom padding/negative margin pair keeps descenders (commas,
        // g, y) from being clipped by the mask track.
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
      ))}
    </Tag>
  );
}
