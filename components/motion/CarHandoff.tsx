"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ViewTransition } from "react";
import { isMeasurable, measure } from "@/lib/motion/geometry";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * The car handoff - the car travels between pages (design §7.4).
 *
 * Two paths, one geometry:
 * - View Transitions (primary, Chromium 125+): the car image is wrapped in
 *   React's `<ViewTransition>` with a per-model name on both the source and
 *   the destination hero, so the browser morphs it across the Next.js App
 *   Router navigation. Next 16 needs no config flag for this - the
 *   `experimental.viewTransition` option was removed in 16.3.
 * - Overlay fallback: where `document.startViewTransition` is unavailable, a
 *   fixed Framer Motion copy of the hero flies from the measured source rect
 *   to the measured hero rect, then fades.
 * Both paths capture the source with `measure()` from `lib/motion/geometry`.
 *
 * Reduced motion: no handoff at all - navigation is an instant cut.
 */

interface HandoffSource {
  slug: string;
  rect: DOMRect;
  at: number;
}

/**
 * Module scope: the click happens before the destination renders, so the
 * source rect cannot live in the destination's React state.
 */
let pendingHandoff: HandoffSource | null = null;

/** How long a recorded handoff stays valid (a slow navigation is not one). */
const HANDOFF_TTL_MS = 5000;

/** The browser API probe - mocked away in tests to force the fallback. */
function supportsViewTransitions(): boolean {
  return (
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function"
  );
}

/**
 * Whether a handoff is in flight. Read at the destination's render/effect
 * time, before `CarHandoff` consumes it.
 */
export function hasPendingHandoff(): boolean {
  return (
    pendingHandoff !== null &&
    performance.now() - pendingHandoff.at < HANDOFF_TTL_MS
  );
}

function takePendingHandoff(): HandoffSource | null {
  const source = hasPendingHandoff() ? pendingHandoff : null;
  pendingHandoff = null;
  return source;
}

/**
 * Wraps a car image in React's `<ViewTransition>` so the browser can morph it
 * between routes. Browsers without support simply render the children (the
 * overlay fallback covers them). Reduced motion opts out entirely.
 */
export function HandoffView({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) return <>{children}</>;

  return (
    <ViewTransition name={name} share="auto" default="none">
      {children}
    </ViewTransition>
  );
}

interface Overlay {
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

let handoffCount = 0;

/**
 * The transition layer, mounted once in the root layout: records the car's
 * rect on click, then drives whichever handoff path the browser supports.
 *
 * A settled overlay stays mounted (invisible, `pointer-events-none`) until
 * the next handoff replaces it: it is the stable observable state the e2e
 * spec asserts on, and unmounting it mid-fade would race the animation.
 */
export function CarHandoff() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const [overlay, setOverlay] = useState<Overlay | null>(null);

  // Capture phase: record the source rect before the link's own handler
  // starts the navigation.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      // Reduced motion is the instant cut: no rect, no overlay.
      if (reducedMotion) return;

      const target = event.target;
      const link =
        target instanceof Element
          ? target.closest<HTMLAnchorElement>("a[data-handoff]")
          : null;
      const slug = link?.getAttribute("data-handoff");
      if (!link || !slug) return;

      const source = document.querySelector(
        `[data-handoff-source="${CSS.escape(slug)}"]`,
      );
      const rect = measure(source ?? link);
      if (!isMeasurable(rect)) return;

      pendingHandoff = { slug, rect, at: performance.now() };
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [reducedMotion]);

  // At the destination: View Transitions morph natively; without support,
  // fly an overlay from the recorded source rect to the measured hero.
  useEffect(() => {
    if (reducedMotion) {
      pendingHandoff = null;
      return;
    }

    if (!hasPendingHandoff()) return;

    if (supportsViewTransitions()) {
      // The browser owns this handoff; nothing to overlay.
      pendingHandoff = null;
      return;
    }

    let frame = 0;
    let tries = 0;

    const step = () => {
      const target = document.querySelector("[data-handoff-target]");
      const rect = measure(target);
      const src = target?.getAttribute("data-handoff-image") ?? "";

      if (target && src && isMeasurable(rect)) {
        const source = takePendingHandoff();
        if (source) {
          setOverlay({
            id: ++handoffCount,
            from: source.rect,
            to: rect,
            src,
            phase: "fly",
          });
        }
        return;
      }

      // The destination may still be streaming in; wait for it, bounded.
      if (tries++ < 120) {
        frame = requestAnimationFrame(step);
      } else {
        pendingHandoff = null;
      }
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [pathname, reducedMotion]);

  if (!overlay) return null;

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
      onAnimationComplete={() =>
        setOverlay((current) =>
          current && current.phase === "fly"
            ? { ...current, phase: "done" }
            : current,
        )
      }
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
