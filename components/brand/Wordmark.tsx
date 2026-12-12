import type { SVGProps } from "react";

interface WordmarkProps extends SVGProps<SVGSVGElement> {
  /**
   * Accessible name of the wordmark. When omitted the mark is decorative and
   * hidden from assistive technology - the surrounding link or heading must
   * then carry the name "VEYRA" itself.
   */
  label?: string;
}

/**
 * Letterforms in drawing order, each in its own local space (cap height 56)
 * with the x offset that gives the mark its wide, even tracking. Advances
 * differ per letter (V/E/Y/R/A are 40/32/40/40/44 wide) but the gaps between
 * them are a constant 36 units, which is what reads as even spacing.
 */
const LETTERS = [
  { name: "V", x: 0, d: "M0 0 L20 56 L40 0" },
  { name: "E", x: 76, d: "M0 0 V56 M0 0 H32 M0 28 H24 M0 56 H32" },
  { name: "Y", x: 144, d: "M0 0 L20 28 L40 0 M20 28 V56" },
  { name: "R", x: 220, d: "M0 0 V56 M0 0 H24 C34 0 34 28 24 28 H0 M20 28 L38 56" },
  { name: "A", x: 296, d: "M0 56 L22 0 L44 56 M11 36 H33" },
] as const;

/**
 * The VEYRA wordmark: hand-drawn monoline capitals, wide-tracked, in
 * `currentColor` so it inherits from its context. Geometry lives in one
 * coordinate system (cap height 56); scale it with a height utility.
 */
export function Wordmark({ label, className, ...props }: WordmarkProps) {
  return (
    <svg
      viewBox="-3 -3 346 62"
      fill="none"
      focusable="false"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      {...props}
    >
      <g stroke="currentColor" strokeWidth={5} strokeLinecap="square">
        {LETTERS.map((letter) => (
          <g key={letter.name} data-letter={letter.name} transform={`translate(${letter.x} 0)`}>
            <path d={letter.d} />
          </g>
        ))}
      </g>
    </svg>
  );
}
