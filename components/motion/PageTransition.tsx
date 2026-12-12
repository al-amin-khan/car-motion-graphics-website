"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { hasPendingHandoff } from "@/components/motion/CarHandoff";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/**
 * The page reveal between routes.
 *
 * Keyed by pathname so a navigation replaces the page subtree wholesale - the
 * safe reconciliation for pages whose DOM has been restructured by pinned
 * ScrollTriggers - and so each destination mounts at its initial state with no
 * flash of the final page. Opacity only, so it never shifts the geometry the
 * handoff measures.
 *
 * The reveal runs on navigations, not on the first load: it is armed by an
 * internal link click (an event handler, not render state), which also keeps
 * an accessibility scan of a freshly loaded page from measuring a half-faded
 * document. A car handoff already carries the transition, and reduced motion
 * is an instant cut.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const [navigated, setNavigated] = useState(false);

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
      if (link?.getAttribute("href")?.startsWith("/")) setNavigated(true);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  const handoff = hasPendingHandoff();

  return (
    <motion.div
      key={pathname}
      className="flex flex-1 flex-col"
      initial={
        navigated && !reducedMotion && !handoff ? { opacity: 0 } : false
      }
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
