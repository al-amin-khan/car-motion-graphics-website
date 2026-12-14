"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * The page reveal between routes.
 *
 * Keyed by pathname so a navigation replaces the page subtree wholesale - the
 * safe reconciliation for pages whose DOM has been restructured by pinned
 * ScrollTriggers - and so each destination mounts at its initial state with no
 * flash of the final page. Opacity only (`page-reveal` in globals.css), so it
 * never shifts the geometry the handoff measures.
 *
 * The reveal runs on navigations, not on the first load: a click on a plain
 * internal link records the page being left, and only the destination (a new
 * key) animates. A car handoff already carries the transition, and reduced
 * motion is an instant cut. Plain CSS instead of Framer Motion: this is the
 * only animation the page transition needs, and keeping Motion out of the root
 * layout keeps ~50KB of client JS off every route's first load.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  /** The pathname a plain-link navigation started from. */
  const [navFrom, setNavFrom] = useState<string | null>(null);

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
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a[href]")
          : null;
      const href = link?.getAttribute("href");
      if (!link || !href?.startsWith("/")) return;

      // Handoff links morph the car across the route change - the reveal
      // would double up with that transition. Clear any pathname left by an
      // earlier plain link, otherwise it would still be stale on arrival.
      if (link.hasAttribute("data-handoff")) {
        setNavFrom(null);
        return;
      }

      setNavFrom(pathname);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname]);

  const reveal =
    navFrom !== null && navFrom !== pathname && !reducedMotion;

  return (
    <div
      key={pathname}
      className={["flex flex-1 flex-col", reveal ? "page-reveal" : ""]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}
