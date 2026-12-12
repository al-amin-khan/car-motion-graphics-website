/**
 * Shared geometry for the car handoff (design §7.4).
 *
 * Both handoff paths - the browser's View Transitions morph and the Framer
 * Motion overlay fallback - measure through this one utility, so the two paths
 * agree on what "the car's rect" means: the element's border box in viewport
 * coordinates, exactly what `getBoundingClientRect` reports.
 */

/** The subset of DOMRect the handoff needs. */
export type Rect = Pick<DOMRect, "x" | "y" | "width" | "height">;

/**
 * Measure an element's border box in viewport coordinates.
 * A missing element measures as an empty rect at the origin.
 */
export function measure(element: Element | null | undefined): DOMRect {
  if (!element) return new DOMRect(0, 0, 0, 0);
  return element.getBoundingClientRect();
}

/** Whether a measured rect can carry a handoff (a visible, non-zero box). */
export function isMeasurable(rect: Rect): boolean {
  return rect.width > 0 && rect.height > 0;
}
