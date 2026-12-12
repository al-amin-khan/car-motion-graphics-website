"use client";

import type { ReactNode } from "react";
import {
  ReducedMotionContext,
  useMediaReducedMotion,
} from "@/lib/motion/useReducedMotion";

/**
 * Single source of truth for `prefers-reduced-motion` in the app.
 *
 * One media-query subscription at the root; every motion island reads the
 * value through `useReducedMotion()` and renders its static final state
 * when it is `true`.
 */
export function ReducedMotionProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useMediaReducedMotion();

  return (
    <ReducedMotionContext value={reducedMotion}>
      {children}
    </ReducedMotionContext>
  );
}
