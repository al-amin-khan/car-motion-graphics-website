/**
 * Coarse device-capability probe for WebGL features.
 *
 * This is deliberately blunt - it only answers "is a WebGL canvas worth
 * mounting on this device at all?". The thresholds are tunable defaults:
 * Task 20 owns the final device tiers (and any adaptive quality levels that
 * build on this).
 *
 * Reads `window`/`navigator`, so call it from an effect or an event handler,
 * never during render on the server.
 */
export function deviceLite(): boolean {
  if (typeof window === "undefined") return false;

  // Reduced motion is the strongest signal: no animated canvas, period.
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return true;
  }

  // Phone-class viewports are treated as lite until Task 20 tunes tiers.
  if (window.innerWidth < 768) return true;

  const cores = navigator.hardwareConcurrency;
  if (typeof cores === "number" && cores > 0 && cores <= 2) return true;

  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  if (typeof memory === "number" && memory <= 2) return true;

  return false;
}
