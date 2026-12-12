"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Whether an element has come within `rootMargin` of the viewport - the same
 * one-viewport preload the WebGL host uses, as a hook.
 *
 * Latches: once seen it stays true (and the observer disconnects), so heavy
 * lazy content never pops in and out while scrolling.
 */
export function useNearViewport(
  ref: RefObject<Element | null>,
  rootMargin = "100% 0px",
): boolean {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return near;
}
