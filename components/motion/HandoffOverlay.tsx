"use client";

import { motion } from "motion/react";
import Image from "next/image";

/**
 * The Framer Motion overlay fallback of the car handoff: a fixed copy of the
 * car flying from the clicked plate's rect to the destination hero's rect,
 * then fading out.
 *
 * Split from `CarHandoff` so Motion is a lazily fetched chunk: the overlay
 * only exists after a click on a browser without View Transitions, so the
 * rest of the site never pays for it.
 */

export interface HandoffOverlayData {
  /** Identity of one handoff: the overlay is keyed on it so every handoff
   * mounts a fresh element and Framer Motion's `initial` (the clicked plate's
   * rect) applies again - a reused node would retarget from the previous
   * landing rect. */
  id: number;
  from: DOMRect;
  to: DOMRect;
  src: string;
  phase: "fly" | "done";
}

export function HandoffOverlay({
  overlay,
  onLanded,
}: {
  overlay: HandoffOverlayData;
  /** Called when the flight finishes, so the parent can settle the phase. */
  onLanded: () => void;
}) {
  const scaleX =
    overlay.from.width > 0 ? overlay.to.width / overlay.from.width : 1;
  const scaleY =
    overlay.from.height > 0 ? overlay.to.height / overlay.from.height : 1;

  return (
    <motion.div
      key={overlay.id}
      data-handoff-overlay=""
      data-handoff-phase={overlay.phase}
      data-handoff-from={[
        Math.round(overlay.from.x),
        Math.round(overlay.from.y),
        Math.round(overlay.from.width),
        Math.round(overlay.from.height),
      ].join(" ")}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[60] overflow-hidden"
      style={{
        width: overlay.from.width,
        height: overlay.from.height,
        transformOrigin: "top left",
      }}
      initial={{ x: overlay.from.x, y: overlay.from.y, scaleX: 1, scaleY: 1 }}
      animate={{ x: overlay.to.x, y: overlay.to.y, scaleX, scaleY }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      onAnimationComplete={onLanded}
    >
      <motion.div
        className="relative h-full w-full"
        animate={{ opacity: overlay.phase === "done" ? 0 : 1 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <Image
          src={overlay.src}
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>
    </motion.div>
  );
}
