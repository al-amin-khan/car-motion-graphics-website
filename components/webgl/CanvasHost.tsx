"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { deviceLite } from "@/lib/motion/device";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";
import { CANVAS_GL_OPTIONS, DPR_RANGE } from "@/lib/webgl/renderer";

export interface CanvasHostProps {
  /** The Three.js scene to mount once the host is on screen. */
  children: ReactNode;
  /** Sizing classes for the host element - the canvas fills it. */
  className?: string;
  /**
   * IntersectionObserver root margin. The default mounts the canvas when the
   * host is within one viewport, per the architecture rules (spec section 14).
   */
  rootMargin?: string;
  /** R3F render mode: `always` for animated scenes, `demand` for still ones. */
  frameloop?: "always" | "demand" | "never";
  /**
   * Opt in to pointer events for canvases that need interaction (e.g. the 3D
   * configurator). Defaults to `false` so decorative canvases stay click-through.
   */
  interactive?: boolean;
}

/**
 * The single WebGL entry point: a lazy, disposable <Canvas> host.
 *
 * - Mounts only after the host intersects (one viewport of preload), then
 *   keeps the context but pauses continuous rendering outside the viewport.
 * - DPR is clamped to {@link DPR_RANGE}, the context options are shared.
 * - Renders no canvas at all under reduced motion or on lite devices
 *   (`deviceLite()`); the consumer supplies any non-WebGL fallback.
 * - R3F owns the renderer and scene objects, so unmounting the Canvas
 *   disposes the WebGL context, geometries, materials and textures.
 *
 * Decorative by design: the host is `aria-hidden`, real content must live in
 * the DOM around it.
 */
export function CanvasHost({
  children,
  className,
  rootMargin = "100% 0px",
  frameloop = "always",
  interactive = false,
}: CanvasHostProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || deviceLite()) return;

    const host = hostRef.current;
    if (!host) return;

    // No observer (very old browser): leave the canvas unmounted - the site
    // degrades to its non-WebGL content instead of eagerly loading Three.js.
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );

    observer.observe(host);
    // Preload and playback are separate. Once mounted, keep the GPU resources
    // warm without spending frames on a scene behind another section.
    const playback = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    });
    playback.observe(host);
    return () => {
      observer.disconnect();
      playback.disconnect();
    };
  }, [reducedMotion, rootMargin]);

  const active = inView && !reducedMotion;

  return (
    <div
      ref={hostRef}
      className={className}
      aria-hidden="true"
      data-canvas-host=""
    >
      {active ? (
        // R3F's wrapper div hard-codes `pointer-events: auto` inline; since it
        // spreads `style` last, this override keeps every decorative canvas
        // from swallowing clicks meant for the page beneath it. Only an
        // explicit `interactive` opt-in restores pointer access.
        <Canvas
          dpr={interactive ? [1, 1.5] : DPR_RANGE}
          frameloop={!visible && frameloop === "always" ? "demand" : frameloop}
          gl={interactive ? { ...CANVAS_GL_OPTIONS, antialias: true } : CANVAS_GL_OPTIONS}
          fallback={null}
          style={{ pointerEvents: interactive ? "auto" : "none" }}
        >
          {children}
        </Canvas>
      ) : null}
    </div>
  );
}
