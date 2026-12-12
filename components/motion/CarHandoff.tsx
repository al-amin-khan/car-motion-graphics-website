"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ViewTransition } from "react";
import type { HandoffOverlayData } from "@/components/motion/HandoffOverlay";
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
 *   to the measured hero rect, then fades. The overlay is its own lazily
 *   fetched chunk (`HandoffOverlay`), so Motion never weighs on a first load.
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

/** The studio and the lineup can show the same model on the same page.
 * Pair the destination with the specific photograph that was clicked. */
export function handoffTargetName(slug: string): string {
  const studio = `studio-${slug}`;
  return `car-${pendingHandoff?.slug === studio && hasPendingHandoff() ? studio : slug}`;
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

let handoffCount = 0;

/**
 * The Motion overlay, split into its own chunk: it only exists after a click
 * on a browser without View Transitions.
 */
const HandoffOverlay = dynamic(
  () => import("@/components/motion/HandoffOverlay").then((m) => m.HandoffOverlay),
  { ssr: false },
);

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
  const [overlay, setOverlay] = useState<HandoffOverlayData | null>(null);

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

  return (
    <HandoffOverlay
      overlay={overlay}
      onLanded={() =>
        setOverlay((current) =>
          current && current.phase === "fly"
            ? { ...current, phase: "done" }
            : current,
        )
      }
    />
  );
}
