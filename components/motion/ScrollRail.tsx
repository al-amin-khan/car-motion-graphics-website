"use client";

import type { RefObject } from "react";
import type { ScrollTrigger } from "@/lib/motion/gsap";
import { seekScroll } from "./SmoothScroll";
import styles from "./ScrollRail.module.css";

/** One native range per pinned timeline. The pin writes the value directly
 * so scrolling never schedules a React render or a second animation. */
export function ScrollRail({
  pin,
  label,
}: {
  pin: RefObject<ScrollTrigger | null>;
  label: string;
}) {
  return (
    <div className={styles.rail}>
      <input
        data-scroll-rail=""
        className={styles.input}
        aria-label={label}
        type="range"
        min="0"
        max="100"
        defaultValue="0"
        step="0.1"
        onKeyDown={(event) => {
          // Even a very short pin must advance by at least one CSS pixel.
          const trigger = pin.current;
          if (!trigger) return;
          const { key } = event;
          const forward = key === "ArrowRight" || key === "ArrowUp";
          if (!forward && key !== "ArrowLeft" && key !== "ArrowDown") return;
          event.preventDefault();
          const { start, end, progress } = trigger;
          const target = start + progress * (end - start) + (forward ? 1 : -1);
          seekScroll(Math.max(start, Math.min(end, target)));
        }}
        onChange={(event) => {
          const trigger = pin.current;
          if (!trigger) return;
          const progress = event.currentTarget.valueAsNumber / 100;
          seekScroll(trigger.start + progress * (trigger.end - trigger.start));
        }}
      />
      <span aria-hidden="true">Drag</span>
      <svg
        viewBox="0 0 32 12"
        width="32"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path d="M6 1 1 6l5 5M26 1l5 5-5 5M1 6h30" />
      </svg>
    </div>
  );
}
