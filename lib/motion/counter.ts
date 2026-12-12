/**
 * Counter formatting for the Performance beat.
 *
 * The numbers are scrubbed by scroll progress, so the display contract is
 * strict: a counter keeps a fixed decimal width for its whole range (min and
 * max fraction digits are the same) - otherwise "2" would become "2.0" and the
 * line would jump - and thousands are grouped exactly like the spec sheets.
 */

/** Formats a scrubbed value for display, with a stable width. */
export function formatCounter(value: number, decimals = 0): string {
  const fractionDigits = Math.max(0, Math.trunc(decimals));

  return value.toLocaleString("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

/**
 * Reads a spec-sheet value ("1,410", "1.9") back as a number, or `null` when
 * the value is not numeric - the Performance beat then simply skips it
 * instead of counting to `NaN`.
 */
export function parseSpecNumber(value: string): number | null {
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : null;
}
